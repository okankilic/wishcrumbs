import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Plus,
  Bell,
  Compass,
  CheckCircle2,
  Calendar,
  X,
  Dices,
} from 'lucide-react';

import {
  BucketItem,
  CategoryDefinition,
  PlanType,
  ViewTab,
  WishExpense,
  WishStep,
  StepListKey,
} from './types';
import {
  loadBucketItems,
  saveBucketItems,
  loadCategories,
  saveCategories,
  loadTheme,
  saveTheme,
  ThemePreference,
  loadLanguage,
  saveLanguage,
} from './services/storage';
import { LanguagePreference, getLocale, resolveLocale, setLocale, t, kindKey } from './i18n';
import { deviceCurrency } from './data/currencies';
import { kindFor } from './data/categories';
import {
  playChimeSound,
  sendBrowserNotification,
  getUnnotifiedDueItems,
  reminderNextAt,
} from './services/notifications';
import { saveAttachment, deleteAttachmentBlobs } from './services/attachments';
import { syncNativeReminders, onReminderTapped } from './services/reminderScheduler';
import { isNative, applyNativeTheme } from './services/platform';
import { onSharedContent, toDraft } from './services/shareInbox';
import { VoiceCommand, onVoiceCommand } from './services/siri';
import { notify } from './services/dialogs';
import { photoKey } from './utils/photoKey';
import { isInMoments } from './utils/moments';
import { newStep, stepProgress, toggleStep } from './utils/steps';
import { expenseCurrency, formatMoney, newExpense, stampCurrency, wishCurrency } from './utils/expenses';

import { TopNav } from './components/TopNav';
import { BottomTabBar } from './components/BottomTabBar';
import { FloatingActions } from './components/FloatingActions';
import { CategoryFilter } from './components/CategoryFilter';
import { TypeFilter } from './components/PlanTypeControls';
import { EmptyState } from './components/EmptyState';
import { JournalList } from './components/JournalList';
import { ItemDetailDrawer } from './components/ItemDetailDrawer';
import { ItemFormDrawer } from './components/ItemFormDrawer';
import { MilestoneSheet } from './components/MilestoneSheet';
import { ReminderHorizonView } from './components/ReminderHorizonView';
import { getHorizonDueItems, horizonTime } from './utils/targetDate';
import { VaultView, isInVault, keptCategoryIds, vaultDate } from './components/VaultView';
import { HORIZON_RANGES, VAULT_RANGES, TimeRange, earlierYears, isInRange, isTimeInRange } from './utils/timeRange';
import { doneAction, tickDateLabel } from './utils/routineTick';
import { TimeRangeFilter } from './components/TimeRangeFilter';
import { MilestonesArchiveView } from './components/MilestonesArchiveView';
import { InProgressView } from './components/InProgressView';
import { SerendipitySheet } from './components/SerendipitySheet';
import { SettingsView } from './components/SettingsView';
import { Sheet } from './components/Sheet';
import { DialogHost } from './components/DialogHost';

export default function App() {
  // State
  const [items, setItems] = useState<BucketItem[]>([]);
  const [categories, setCategories] = useState<CategoryDefinition[]>([]);
  // Storage is async; nothing is saved, synced or rendered until the stored data is loaded
  const [isHydrated, setIsHydrated] = useState(false);
  // Storage couldn't be read: show a retry screen, and never save over what's stored
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  // The stored wishes couldn't be understood and were set aside; tell the user once the app is up
  const keptItemsCopyRef = useRef(false);
  const [currentTab, setCurrentTab] = useState<ViewTab>('feed');
  // Each tab keeps its own category pick
  const [categoryByTab, setCategoryByTab] = useState<Partial<Record<ViewTab, string>>>({});
  const selectedCategoryId = categoryByTab[currentTab] ?? 'all';
  const setSelectedCategoryId = (id: string, tab: ViewTab = currentTab) =>
    setCategoryByTab((prev) => ({ ...prev, [tab]: id }));
  // Each tab also keeps its own type pick (plan, task, routine); undefined is All
  const [typeByTab, setTypeByTab] = useState<Partial<Record<ViewTab, PlanType>>>({});
  const selectedType = typeByTab[currentTab];
  const setSelectedType = (type: PlanType | undefined) =>
    setTypeByTab((prev) => ({ ...prev, [currentTab]: type }));
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // The filter row is hidden until the floating Filter button opens it (in memory only)
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  // The Vault's time filter, in memory only like the category picks
  const [vaultRange, setVaultRange] = useState<TimeRange>('all');
  const [horizonRange, setHorizonRange] = useState<TimeRange>('all');
  // The wish just started, scrolled to and highlighted on Now
  const [focusedNowId, setFocusedNowId] = useState<string | null>(null);

  // Sheets
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<BucketItem | null>(null);
  const [viewingItem, setViewingItem] = useState<BucketItem | null>(null);
  const [celebratingItem, setCelebratingItem] = useState<BucketItem | null>(null);
  const [isMilestoneOpen, setIsMilestoneOpen] = useState(false);
  const [isSerendipityOpen, setIsSerendipityOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isVaultRangeOpen, setIsVaultRangeOpen] = useState(false);
  const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);
  const [isHorizonRangeOpen, setIsHorizonRangeOpen] = useState(false);

  // Desktop Mobile Frame Toggle
  const [isMobileFrame, setIsMobileFrame] = useState(false);

  // Appearance: 'system' follows prefers-color-scheme, otherwise forced via data-theme
  const [theme, setTheme] = useState<ThemePreference>('system');

  // The currency new wishes start with (the device's region); each wish keeps its own once it has one
  const defaultCurrency = useMemo(deviceCurrency, []);

  // 'system' follows the device language; the module-level locale in src/i18n is set before each render
  const [language, setLanguage] = useState<LanguagePreference>('system');
  const locale = resolveLocale(language);
  if (getLocale() !== locale) setLocale(locale);

  useEffect(() => {
    let cancelled = false;
    // The language loads first, so the boot screens and toasts use it
    loadLanguage()
      .then((loadedLanguage) => {
        setLocale(resolveLocale(loadedLanguage));
        return Promise.all([
          loadedLanguage,
          loadBucketItems(),
          loadCategories(),
          loadTheme(),
        ]);
      })
      .then(([loadedLanguage, loadedItems, loadedCategories, loadedTheme]) => {
        if (cancelled) return;
        setLanguage(loadedLanguage);
        keptItemsCopyRef.current = Boolean(loadedItems.keptCopyAs);
        setItems(stampCurrency(loadedItems.value, defaultCurrency));
        setCategories(loadedCategories.value);
        setTheme(loadedTheme);
        setLoadFailed(false);
        setIsHydrated(true);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Failed to load stored data:', err);
        setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  // DialogHost (a child) registers in its own effect, which runs before this one
  useEffect(() => {
    if (!isHydrated || !keptItemsCopyRef.current) return;
    keptItemsCopyRef.current = false;
    notify(
      t('toast.keptCopy'),
      'info',
      { durationMs: 10000 }
    );
  }, [isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    const root = document.documentElement;
    if (theme === 'system') {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = theme;
    }
    saveTheme(theme);
    applyNativeTheme(theme);
  }, [theme, isHydrated]);

  useEffect(() => {
    if (isHydrated) saveLanguage(language);
  }, [language, isHydrated]);

  // Active Reminder In-App Toast
  const [activeToastItem, setActiveToastItem] = useState<BucketItem | null>(null);

  // Persist items and hand reminders to the OS (native only)
  useEffect(() => {
    if (!isHydrated) return;
    // Siri reads the saved file, so it hears about new titles once the write has landed
    saveBucketItems(items);
    syncNativeReminders(items);
    // The OS notification text is fixed when scheduled, so a language change re-schedules too
  }, [items, isHydrated, locale]);

  // Tapping a native reminder notification opens that item
  const [tappedItemId, setTappedItemId] = useState<string | null>(null);
  useEffect(() => onReminderTapped(setTappedItemId), []);
  useEffect(() => {
    if (!tappedItemId || !isHydrated) return;
    const item = items.find((i) => i.id === tappedItemId);
    if (item) setViewingItem(item);
    setTappedItemId(null);
  }, [tappedItemId, items, isHydrated]);

  // Links, text and photos shared from other apps, and plans added through Siri, open the New wish form
  // prefilled (native only). They queue while the form is open, so a draft never wipes what's being typed.
  const [formDraft, setFormDraft] = useState<Partial<BucketItem> | null>(null);
  const [queuedDrafts, setQueuedDrafts] = useState<Partial<BucketItem>[]>([]);
  useEffect(
    () =>
      onSharedContent((payload) => {
        toDraft(payload).then((draft) => setQueuedDrafts((prev) => [...prev, draft]));
      }),
    []
  );
  useEffect(() => {
    if (!isHydrated || isFormOpen || queuedDrafts.length === 0) return;
    setEditingItem(null);
    setFormDraft(queuedDrafts[0]);
    setQueuedDrafts((prev) => prev.slice(1));
    setIsFormOpen(true);
  }, [queuedDrafts, isFormOpen, isHydrated]);

  // Siri (iOS): Save, Start and Finish wait for hydration, then run below
  const [pendingVoice, setPendingVoice] = useState<VoiceCommand[]>([]);
  useEffect(() => onVoiceCommand((command) => setPendingVoice((prev) => [...prev, command])), []);

  // Persist categories
  useEffect(() => {
    if (!isHydrated) return;
    saveCategories(categories);
  }, [categories, isHydrated]);

  // Periodic Reminder Checker (checks every 30 seconds); each occurrence alerts once, via lastNotifiedAt
  useEffect(() => {
    const checkReminders = () => {
      const fresh = getUnnotifiedDueItems(items);
      if (fresh.length === 0) return;
      const firstDue = fresh[0];
      setActiveToastItem(firstDue);
      playChimeSound();
      sendBrowserNotification(
        firstDue.title,
        t(kindKey('notifications.body', firstDue.type))
      );
      const nowIso = new Date().toISOString();
      const freshIds = new Set(fresh.map((i) => i.id));
      setItems((prev) =>
        prev.map((i) =>
          freshIds.has(i.id) && i.reminder
            ? { ...i, reminder: { ...i.reminder, lastNotifiedAt: nowIso } }
            : i
        )
      );
    };

    if (!isHydrated) return;
    checkReminders();
    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, [items, isHydrated]);

  // The Horizon badge counts what its Due group shows. A passed Until date comes due at midnight
  // with no items change, so a minute clock keeps the count fresh.
  const [badgeClock, setBadgeClock] = useState(() => Date.now());
  useEffect(() => {
    const interval = setInterval(() => setBadgeClock(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);
  const dueRemindersCount = useMemo(() => {
    return getHorizonDueItems(items, badgeClock).length;
  }, [items, badgeClock]);

  // Handlers
  // Builds a new plan with the usual fallbacks and puts it at the top of the Journal (the form and Siri both use it)
  const createItem = (itemData: Partial<BucketItem>): BucketItem => {
    const nowIso = new Date().toISOString();
    const type = itemData.type || kindFor(itemData.categoryId);
    const newItem: BucketItem = {
      id: `verge-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      categoryId: itemData.categoryId || 'go',
      title: itemData.title || t(kindKey('form.untitled', type)),
      description: itemData.description || '',
      priority: itemData.priority || 'someday',
      type,
      targetDate: itemData.targetDate,
      location: itemData.location,
      budget: itemData.budget,
      currency: itemData.currency || defaultCurrency,
      mediaMeta: itemData.mediaMeta,
      photos: itemData.photos || [],
      linkUrl: itemData.linkUrl,
      prepSteps: itemData.prepSteps,
      steps: itemData.steps,
      reminder: itemData.reminder,
      status: 'active',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setItems((prev) => [newItem, ...prev]);
    return newItem;
  };

  const handleSaveItem = (itemData: Partial<BucketItem>) => {
    const nowIso = new Date().toISOString();
    if (editingItem) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? ({
                ...item,
                ...itemData,
                updatedAt: nowIso,
              } as BucketItem)
            : item
        )
      );
      if (viewingItem?.id === editingItem.id) {
        setViewingItem((prev) => (prev ? ({ ...prev, ...itemData, updatedAt: nowIso } as BucketItem) : null));
      }
    } else {
      createItem(itemData);
      // New wishes land at the top of the Journal; say so when it isn't the tab on screen
      if (currentTab !== 'feed') {
        notify(t('toast.addedPlans'), 'success', {
          action: { label: t('actions.open'), onAction: () => setCurrentTab('feed') },
        });
      }
    }
  };

  // Applies a patch to an item and to the open detail sheet, if it shows that item
  const patchItem = (id: string, patch: Partial<BucketItem>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
    setViewingItem((prev) => (prev?.id === id ? { ...prev, ...patch } : prev));
  };

  // ✓ on a routine: this occurrence is done and the routine stays, waiting for its next time.
  // Clearing startedAt moves a started one from Now back to the Journal and Horizon.
  const tickRoutine = (item: BucketItem, at: number) => {
    const doneThrough = new Date(at).toISOString();
    const next = reminderNextAt({ ...item.reminder!, doneThrough });
    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id && i.reminder
          ? {
              ...i,
              startedAt: undefined,
              reminder: { ...i.reminder, doneThrough },
              updatedAt: new Date().toISOString(),
            }
          : i
      )
    );
    playChimeSound();
    notify(t('toast.ticked', { title: item.title, date: tickDateLabel(next ?? at) }), 'success');
    if (viewingItem?.id === item.id) setViewingItem(null);
  };

  // The ✓ buttons confirm through InlineConfirm before calling this, so there's no Undo.
  // Finished plans can't be reopened, so this only ever completes (or ticks a routine).
  const handleToggleComplete = (item: BucketItem) => {
    if (item.status === 'completed') return;
    const action = doneAction(item);
    if (action.kind === 'ahead') return;
    setActiveToastItem((prev) => (prev?.id === item.id ? null : prev));
    if (action.kind === 'tick') {
      tickRoutine(item, action.at);
      return;
    }
    notify(t(kindKey('toast.didIt', item.type), { title: item.title }), 'success');
    const nowIso = new Date().toISOString();
    const hiddenInMemories = item.type === 'task';

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#D98F6B', '#E9BD78', '#9BAE91', '#B5A1C8'],
      });
    } catch (err) {
      // graceful
    }
    playChimeSound();

    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id
          ? {
              ...i,
              status: 'completed',
              startedAt: undefined,
              completedAt: nowIso,
              // Plans start on the Memories timeline and tasks off it; the sheet's switch flips it
              hiddenInMemories,
              updatedAt: nowIso,
            }
          : i
      )
    );

    // Routines finish quietly: no sheet, and they never join Moments
    if (item.type !== 'routine') {
      setCelebratingItem({
        ...item,
        status: 'completed',
        startedAt: undefined,
        completedAt: nowIso,
        hiddenInMemories,
      });
      setIsMilestoneOpen(true);
    }
    if (viewingItem?.id === item.id) {
      setViewingItem(null);
    }
  };

  const handleToggleHiddenInMemories = (item: BucketItem) => {
    const hiddenInMemories = !item.hiddenInMemories;
    patchItem(item.id, { hiddenInMemories });
    setCelebratingItem((prev) => (prev?.id === item.id ? { ...prev, hiddenInMemories } : prev));
  };

  // Start confirms through InlineConfirm before calling this, so there's no Undo.
  // There's no Stop: a started plan is finished or deleted, never moved back to the Journal.
  const handleStart = (item: BucketItem) => {
    if (item.startedAt || item.status !== 'active') return;
    // Prep never blocks starting; the toast just mentions what's still left
    const prepLeft = stepProgress(item.prepSteps);
    const leftCount = prepLeft.total - prepLeft.done;
    notify(
      leftCount > 0
        ? `${t('toast.started', { title: item.title })} ${t('prep.left', { count: leftCount })}`
        : t('toast.started', { title: item.title }),
      'success'
    );
    const nowIso = new Date().toISOString();
    const startedAt = nowIso;

    // Take the user to the wish they just started
    setCurrentTab('inprogress');
    setCategoryByTab((prev) => {
      const pick = prev.inprogress;
      return pick && pick !== 'all' && pick !== item.categoryId ? { ...prev, inprogress: undefined } : prev;
    });
    setTypeByTab((prev) =>
      prev.inprogress && prev.inprogress !== item.type ? { ...prev, inprogress: undefined } : prev
    );
    setViewingItem((prev) => (prev?.id === item.id ? null : prev));
    setFocusedNowId(item.id);

    setItems((prev) =>
      prev.map((i) =>
        i.id === item.id
          ? {
              ...i,
              startedAt,
              updatedAt: nowIso,
            }
          : i
      )
    );

    if (viewingItem?.id === item.id) {
      setViewingItem((prev) => (prev ? { ...prev, startedAt, updatedAt: nowIso } : prev));
    }
  };

  // Siri only adds plans; each one is saved as soon as the journal is loaded
  useEffect(() => {
    if (!isHydrated || pendingVoice.length === 0) return;
    const [command, ...rest] = pendingVoice;
    setPendingVoice(rest);
    // Saved without the form, so routines (which need a reminder: a spoken Routine, or SiriKit's Pay and
    // Remember, which send no kind) open the form instead
    const { title, type } = command;
    const categoryId = command.categoryId ?? 'do';
    if ((type ?? kindFor(categoryId)) === 'routine') {
      setQueuedDrafts((prev) => [...prev, { title, categoryId, type }]);
    } else {
      createItem({ title, categoryId, type });
      notify(t('siri.added', { title }), 'success', {
        action: { label: t('actions.open'), onAction: () => setCurrentTab('feed') },
      });
    }
  }, [pendingVoice, isHydrated]);

  // Applies a change to one of an item's checklists (steps or prep), working from the latest copy so quick taps don't undo each other
  const updateSteps = (id: string, change: (steps: WishStep[]) => WishStep[], list: StepListKey = 'steps') => {
    const nowIso = new Date().toISOString();
    const apply = (i: BucketItem): BucketItem => {
      const steps = change(i[list] || []);
      return { ...i, [list]: steps.length > 0 ? steps : undefined, updatedAt: nowIso };
    };
    setItems((prev) => prev.map((i) => (i.id === id ? apply(i) : i)));
    setViewingItem((prev) => (prev?.id === id ? apply(prev) : prev));
  };

  const handleToggleStep = (item: BucketItem, stepId: string, list: StepListKey = 'steps') => {
    updateSteps(item.id, (steps) => toggleStep(steps, stepId), list);
  };

  const handleAddStep = (item: BucketItem, title: string, list: StepListKey = 'steps') => {
    updateSteps(item.id, (steps) => [...steps, newStep(title)], list);
  };

  const handleRemoveStep = (item: BucketItem, stepId: string, list: StepListKey = 'steps') => {
    const step = item[list]?.find((s) => s.id === stepId);
    if (!step) return;
    // StepList confirms the removal first
    updateSteps(item.id, (steps) => steps.filter((s) => s.id !== stepId), list);
    notify(t('toast.stepRemoved', { title: step.title }), 'info');
  };

  // Applies a change to an item's expenses, working from the latest copy like updateSteps
  const updateExpenses = (id: string, change: (expenses: WishExpense[]) => WishExpense[]) => {
    const nowIso = new Date().toISOString();
    const apply = (i: BucketItem): BucketItem => {
      const expenses = change(i.expenses || []);
      return { ...i, expenses: expenses.length > 0 ? expenses : undefined, updatedAt: nowIso };
    };
    setItems((prev) => prev.map((i) => (i.id === id ? apply(i) : i)));
    setViewingItem((prev) => (prev?.id === id ? apply(prev) : prev));
    // The finish sheet can log expenses too
    setCelebratingItem((prev) => (prev?.id === id ? apply(prev) : prev));
  };

  // currency is set only when the expense was paid in another currency than the wish's
  const handleAddExpense = (item: BucketItem, amount: number, note?: string, currency?: string) => {
    updateExpenses(item.id, (expenses) => [...expenses, newExpense(amount, note, currency)]);
    notify(t('toast.expenseLogged', { amount: formatMoney(amount, currency ?? wishCurrency(item)), title: item.title }), 'success');
  };

  const handleRemoveExpense = (item: BucketItem, expenseId: string) => {
    const expense = item.expenses?.find((e) => e.id === expenseId);
    if (!expense) return;
    // ExpenseList confirms the removal first
    updateExpenses(item.id, (expenses) => expenses.filter((e) => e.id !== expenseId));
    notify(t('toast.expenseRemoved', { amount: formatMoney(expense.amount, expenseCurrency(expense, wishCurrency(item))) }), 'info');
  };

  const handleAddPhoto = (item: BucketItem, photoDataUrl: string, note?: string) => {
    const nowIso = new Date().toISOString();
    const append = (i: BucketItem): BucketItem => ({
      ...i,
      photos: [...(i.photos || []), photoDataUrl],
      photoNotes: note ? { ...i.photoNotes, [photoKey(photoDataUrl)]: note } : i.photoNotes,
      updatedAt: nowIso,
    });

    setItems((prev) => prev.map((i) => (i.id === item.id ? append(i) : i)));
    if (viewingItem?.id === item.id) {
      setViewingItem((prev) => (prev ? append(prev) : prev));
    }
  };

  // Videos and PDFs are stored as files (native) or in IndexedDB (web); the item keeps only their metadata
  const handleAddAttachment = async (item: BucketItem, file: File, note?: string) => {
    try {
      const id = `att-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
      await saveAttachment(id, file);
      const nowIso = new Date().toISOString();
      const append = (i: BucketItem): BucketItem => ({
        ...i,
        attachments: [
          ...(i.attachments || []),
          { id, name: file.name, mimeType: file.type, size: file.size, addedAt: nowIso, note },
        ],
        updatedAt: nowIso,
      });

      setItems((prev) => prev.map((i) => (i.id === item.id ? append(i) : i)));
      if (viewingItem?.id === item.id) {
        setViewingItem((prev) => (prev ? append(prev) : prev));
      }
    } catch (err) {
      console.error('Failed to add file:', err);
      notify(t('errors.addFile', { name: file.name }), 'error');
    }
  };

  const handleSaveReflection = (itemId: string, reflection: string, rating: number, completedAt?: string) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === itemId
          ? {
              ...i,
              completionReflection: reflection,
              completionRating: rating,
              ...(completedAt ? { completedAt } : {}),
              updatedAt: new Date().toISOString(),
            }
          : i
      )
    );
  };

  const handleDeleteItem = (id: string) => {
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) return;
    const target = items[index];

    // Delete is confirmed inline first, so its files can go right away
    const attachmentIds = target.attachments?.map((a) => a.id) || [];
    if (attachmentIds.length > 0) {
      deleteAttachmentBlobs(attachmentIds).catch((err) => console.error('Failed to delete attachments:', err));
    }

    setItems((prev) => prev.filter((i) => i.id !== id));
    if (activeToastItem?.id === id) {
      setActiveToastItem(null);
    }
    if (viewingItem?.id === id) {
      setViewingItem(null);
    }

    notify(t('toast.deleted', { title: target.title }), 'info');
  };

  // Closing the global search also clears it, so no hidden filter stays applied
  const handleToggleSearch = () => {
    if (isSearchOpen) setSearchQuery('');
    setIsSearchOpen(!isSearchOpen);
  };

  // Global search: every tab renders from these items
  const searchedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location?.name.toLowerCase().includes(q) ||
        item.mediaMeta?.authorOrCreator?.toLowerCase().includes(q) ||
        item.steps?.some((s) => s.title.toLowerCase().includes(q)) ||
        item.prepSteps?.some((s) => s.title.toLowerCase().includes(q)) ||
        item.expenses?.some((e) => e.note?.toLowerCase().includes(q))
    );
  }, [items, searchQuery]);

  // Categories whose done plans the Vault keeps (set in Settings)
  const keptIds = useMemo(() => keptCategoryIds(categories), [categories]);

  // A plan still ahead: not started (Now) and not done (Moments)
  const isUpcoming = (item: BucketItem) => item.status === 'active' && !item.startedAt;

  // Items each tab lists, so the category filter counts match what the tab shows
  const inTabScope = (item: BucketItem) => {
    switch (currentTab) {
      case 'feed':
        return isUpcoming(item);
      case 'inprogress':
        return item.status === 'active' && Boolean(item.startedAt);
      case 'reminders':
        // Every upcoming plan (active, not started); undated ones only under All time
        return (
          isUpcoming(item) &&
          (horizonRange === 'all' || isTimeInRange(horizonTime(item), horizonRange))
        );
      case 'vault':
        return isInVault(item, keptIds) && isInRange(vaultDate(item), vaultRange);
      case 'milestones':
        return isInMoments(item);
      default:
        return false;
    }
  };

  // Plans the current tab lists before its category pick, used to show the type filter only when it matters
  const hasTypedInScope = useMemo(
    () => searchedItems.some((item) => item.type !== 'plan' && inTabScope(item)),
    [searchedItems, currentTab, vaultRange, horizonRange, keptIds]
  );

  // Dynamic counts (they follow the tab's type pick, so they match the list)
  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    searchedItems.forEach((item) => {
      if (inTabScope(item) && (!selectedType || item.type === selectedType)) {
        counts['all'] = (counts['all'] || 0) + 1;
        counts[item.categoryId] = (counts[item.categoryId] || 0) + 1;
      }
    });
    return counts;
  }, [searchedItems, currentTab, vaultRange, horizonRange, keptIds, selectedType]);

  // Global category filter: every tab renders from these items
  const filteredItems = useMemo(() => {
    if (selectedCategoryId === 'all' && !selectedType) return searchedItems;
    return searchedItems.filter(
      (item) =>
        (selectedCategoryId === 'all' || item.categoryId === selectedCategoryId) &&
        (!selectedType || item.type === selectedType)
    );
  }, [searchedItems, selectedCategoryId, selectedType]);

  // Vault items within the picked time; the year picks come from every Vault wish
  const vaultItems = useMemo(
    () => filteredItems.filter((item) => isInRange(vaultDate(item), vaultRange)),
    [filteredItems, vaultRange]
  );
  // Upcoming plans within the picked time (a due reminder counts as now)
  const horizonItems = useMemo(
    () =>
      filteredItems.filter(
        (item) =>
          isUpcoming(item) && (horizonRange === 'all' || isTimeInRange(horizonTime(item), horizonRange))
      ),
    [filteredItems, horizonRange]
  );
  const vaultYearRanges = useMemo(
    () => earlierYears(searchedItems.filter((i) => isInVault(i, keptIds)).map(vaultDate)),
    [searchedItems, keptIds]
  );

  // Filtered Feed Items, in the user's priority order (the order of the items array)
  const filteredActiveItems = useMemo(() => {
    return filteredItems.filter((item) => item.status === 'active' && !item.startedAt);
  }, [filteredItems]);

  // Reorder only the visible subset: the dragged items swap among the array slots they
  // already occupy, so items hidden by filters or search keep their positions
  const handleReorderJournal = (orderedIds: string[]) => {
    setItems((prev) => {
      const visible = new Set(orderedIds);
      const byId = new Map(prev.map((i) => [i.id, i]));
      const next = [...prev];
      let cursor = 0;
      prev.forEach((item, index) => {
        if (visible.has(item.id)) {
          next[index] = byId.get(orderedIds[cursor++])!;
        }
      });
      return next;
    });
  };

  // In-progress items, most recently started first
  const inProgressItems = useMemo(() => {
    return filteredItems
      .filter((item) => item.status === 'active' && item.startedAt)
      .sort((a, b) => new Date(b.startedAt!).getTime() - new Date(a.startedAt!).getTime());
  }, [filteredItems]);

  // Empty states offer Clear only while search or the tab's category or type pick hides plans
  const clearFilters =
    selectedCategoryId !== 'all' || selectedType || searchQuery.trim() !== ''
      ? () => {
          setSelectedCategoryId('all');
          setSelectedType(undefined);
          setSearchQuery('');
        }
      : undefined;

  // The Filter button shows a dot while the current tab has a pick the closed row would hide
  const hasActiveFilter =
    selectedCategoryId !== 'all' ||
    !!selectedType ||
    (currentTab === 'reminders' && horizonRange !== 'all') ||
    (currentTab === 'vault' && vaultRange !== 'all');

  if (!isHydrated) {
    if (!loadFailed) return <div className="min-h-screen bg-page" />;
    return (
      <div className="min-h-screen bg-page flex items-center justify-center px-4">
        <div className="max-w-xs text-center space-y-3">
          <h1 className="font-serif-journal text-lg text-ink">{t('boot.failedTitle')}</h1>
          <p className="text-sm text-ink/60">{t('boot.failedHint')}</p>
          <button
            type="button"
            onClick={() => {
              setLoadFailed(false);
              setLoadAttempt((n) => n + 1);
            }}
            className="min-h-[44px] px-5 bg-ink text-paper text-sm font-semibold rounded-lg hover:bg-ink/85 transition-all"
          >
            {t('actions.retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen paper-texture flex flex-col selection:bg-accent/20 selection:text-ink">
      {/* Top Application Navigation */}
      <TopNav
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        activeRemindersCount={dueRemindersCount}
        isMobileFrame={isMobileFrame}
        showMobileFrameToggle={!isNative}
        onToggleMobileFrame={() => setIsMobileFrame(!isMobileFrame)}
        onOpenSerendipity={() => setIsSerendipityOpen(true)}
        isSearchOpen={isSearchOpen}
        onCloseSearch={handleToggleSearch}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isSettingsOpen={isSettingsOpen}
        onToggleSettings={() => setIsSettingsOpen((open) => !open)}
        /* Category filter at the row's end, shown by the floating Filter button and pinned in the header; the Horizon and Vault put their time filter beside it */
        filterBar={
          isFilterOpen ? (
            <>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <CategoryFilter
                  categories={categories}
                  selectedCategoryId={selectedCategoryId}
                  onSelectCategory={setSelectedCategoryId}
                  countsByCategory={countsByCategory}
                  isOpen={isCategoryPickerOpen}
                  onOpen={() => setIsCategoryPickerOpen(true)}
                  onClose={() => setIsCategoryPickerOpen(false)}
                />
                {currentTab === 'reminders' && (
                  <TimeRangeFilter
                    id="horizon"
                    range={horizonRange}
                    options={HORIZON_RANGES}
                    onChange={setHorizonRange}
                    isOpen={isHorizonRangeOpen}
                    onOpen={() => setIsHorizonRangeOpen(true)}
                    onClose={() => setIsHorizonRangeOpen(false)}
                    ariaLabel={t('horizon.filterLabel')}
                    sheetTitle={t('horizon.filterTitle')}
                  />
                )}
                {currentTab === 'vault' && (
                  <TimeRangeFilter
                    id="vault"
                    range={vaultRange}
                    options={[...VAULT_RANGES, ...vaultYearRanges]}
                    onChange={setVaultRange}
                    isOpen={isVaultRangeOpen}
                    onOpen={() => setIsVaultRangeOpen(true)}
                    onClose={() => setIsVaultRangeOpen(false)}
                    ariaLabel={t('vault.filterLabel')}
                    sheetTitle={t('vault.filterTitle')}
                  />
                )}
              </div>
              {(hasTypedInScope || selectedType) && (
                <TypeFilter selectedType={selectedType} onSelectType={setSelectedType} />
              )}
            </>
          ) : undefined
        }
      />

      {/* Main Container */}
      <div className="flex-1 flex justify-center py-3 sm:py-5 px-3 sm:px-6">
        <main
          className={`w-full transition-all duration-300 ${
            isMobileFrame
              ? 'max-w-[420px] bg-card border border-ink/15 rounded-[38px] p-4 shadow-2xl relative my-auto min-h-[780px] overflow-hidden'
              : 'max-w-3xl'
          }`}
        >
          {/* Simulated Mobile Status Notch when in Mobile Frame Mode */}
          {isMobileFrame && (
            <div className="flex items-center justify-between pb-3 pt-1 text-[11px] font-mono text-ink/50 px-2 select-none border-b border-ink/8 mb-3">
              <span>9:41</span>
              <div className="w-16 h-3 bg-ink/10 rounded-full" />
              <span>5G · 100%</span>
            </div>
          )}

          {/* In-App Active Reminder Notification Toast */}
          {activeToastItem && (
            <div className="mb-3.5 p-3 bg-warm border border-alert/30 rounded-2xl shadow-xs flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
              <div
                onClick={() => setViewingItem(activeToastItem)}
                className="flex items-center gap-2.5 min-w-0 cursor-pointer"
              >
                <Bell className="w-4 h-4 text-alert shrink-0" />
                <div className="truncate">
                  <span className="text-[10px] uppercase tracking-wider text-alert font-bold block">
                    {t('banner.reminder')}
                  </span>
                  <span className="text-xs font-semibold text-ink truncate block">
                    {activeToastItem.title}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setActiveToastItem(null)}
                  aria-label={t('banner.dismiss')}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-ink/50 hover:text-ink"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}


          {/* TAB 1: STREAMLINED JOURNAL FEED */}
          {currentTab === 'feed' && (
            <div className="space-y-3">
              {/* Clean Single Paper Card Container for Items */}
              {filteredActiveItems.length === 0 ? (
                <EmptyState
                  icon={<Compass className="w-6 h-6 stroke-[1.5]" />}
                  title={t('empty.journalTitle')}
                  hint={t('empty.journalHint')}
                  onClearFilters={clearFilters}
                  action={
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setIsFormOpen(true);
                      }}
                      className="min-h-[44px] px-4 bg-ink text-paper text-xs font-semibold rounded-lg hover:bg-ink/85 transition-all inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('actions.new')}</span>
                    </button>
                  }
                />
              ) : (
                <JournalList
                  items={filteredActiveItems}
                  categories={categories}
                  onToggleComplete={handleToggleComplete}
                  onStart={handleStart}
                  onDelete={handleDeleteItem}
                  onSelect={(it) => setViewingItem(it)}
                  onReorder={handleReorderJournal}
                />
              )}
            </div>
          )}

          {/* TAB 2: REMINDER HORIZON */}
          {currentTab === 'reminders' && (
            <ReminderHorizonView
              items={horizonItems}
              range={horizonRange}
              categories={categories}
              onNotificationsEnabled={() => syncNativeReminders(items)}
              onToggleComplete={handleToggleComplete}
              onStart={handleStart}
              onDelete={handleDeleteItem}
              onSelect={(it) => setViewingItem(it)}
              onClearFilters={clearFilters}
            />
          )}

          {/* TAB: IN PROGRESS (NOW) */}
          {currentTab === 'inprogress' && (
            <InProgressView
              items={inProgressItems}
              categories={categories}
              onSelect={(it) => setViewingItem(it)}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDeleteItem}
              onAddPhoto={handleAddPhoto}
              onAddAttachment={handleAddAttachment}
              onToggleStep={handleToggleStep}
              onAddExpense={handleAddExpense}
              focusId={focusedNowId}
              onFocusDone={() => setFocusedNowId(null)}
              onClearFilters={clearFilters}
            />
          )}

          {/* TAB 3: CURATED VAULT & SHELF */}
          {currentTab === 'vault' && (
            <VaultView
              items={vaultItems}
              range={vaultRange}
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              onSelect={(it) => setViewingItem(it)}
              onClearFilters={clearFilters}
            />
          )}

          {/* TAB 4: RETROSPECTIVE MEMORIES */}
          {currentTab === 'milestones' && (
            <MilestonesArchiveView
              items={filteredItems}
              categories={categories}
              onSelect={(it) => setViewingItem(it)}
              onEdit={(it) => {
                setCelebratingItem(it);
                setIsMilestoneOpen(true);
              }}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDeleteItem}
              onAddPhoto={handleAddPhoto}
              onAddAttachment={handleAddAttachment}
              onAddExpense={handleAddExpense}
              onClearFilters={clearFilters}
            />
          )}

          {/* Bottom spacer: keeps content clear of the mobile tab bar and the floating Search/New buttons */}
          <div aria-hidden className="pb-36 md:pb-24" />
        </main>
      </div>

      {/* Floating Search and New, on every width */}
      <FloatingActions
        onOpenCreate={() => {
          setEditingItem(null);
          setIsFormOpen(true);
        }}
        isSearchOpen={isSearchOpen}
        onToggleSearch={handleToggleSearch}
        isFilterOpen={isFilterOpen}
        onToggleFilter={() => setIsFilterOpen((open) => !open)}
        hasActiveFilter={hasActiveFilter}
      />

      {/* Mobile Bottom Navigation Bar */}
      <BottomTabBar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        activeRemindersCount={dueRemindersCount}
      />

      {/* Settings, toggled by the gear in TopNav. Before the other sheets so a drawer opened by a reminder or share lands on top */}
      <Sheet
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        width="md"
        labelledBy="settings-sheet-title"
      >
        <SettingsView
          items={items}
          categories={categories}
          onReloadData={(newItems, newCats) => {
            setItems(stampCurrency(newItems, defaultCurrency));
            setCategories(newCats);
            // The selected categories may no longer exist
            setCategoryByTab({});
            setTypeByTab({});
            setIsFilterOpen(false);
            setVaultRange('all');
            setHorizonRange('all');
            setActiveToastItem(null);
          }}
          onCategoriesChange={setCategories}
          theme={theme}
          onThemeChange={setTheme}
          language={language}
          onLanguageChange={setLanguage}
          onNotificationsEnabled={() => syncNativeReminders(items)}
          onClose={() => setIsSettingsOpen(false)}
        />
      </Sheet>

      {/* Item Detail Sheet (Tap-to-Inspect) */}
      <ItemDetailDrawer
        item={viewingItem}
        isOpen={Boolean(viewingItem)}
        onClose={() => setViewingItem(null)}
        onEdit={(it) => {
          setViewingItem(null);
          setEditingItem(it);
          setIsFormOpen(true);
        }}
        onDelete={handleDeleteItem}
        onToggleComplete={handleToggleComplete}
        onStart={handleStart}
        onToggleHiddenInMemories={handleToggleHiddenInMemories}
        onToggleStep={handleToggleStep}
        onAddStep={handleAddStep}
        onRemoveStep={handleRemoveStep}
        onAddExpense={handleAddExpense}
        onRemoveExpense={handleRemoveExpense}
        categoryDef={
          viewingItem
            ? categories.find((c) => c.id === viewingItem.categoryId)
            : undefined
        }
      />

      {/* Item Form Drawer (Create / Edit) */}
      <ItemFormDrawer
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
          setFormDraft(null);
        }}
        onSave={handleSaveItem}
        categories={categories}
        editingItem={editingItem}
        draft={formDraft}
        defaultCategoryId={selectedCategoryId}
        defaultCurrency={defaultCurrency}
      />

      {/* Milestone Accomplishment Sheet */}
      <MilestoneSheet
        key={celebratingItem?.id ?? 'none'}
        isOpen={isMilestoneOpen}
        item={celebratingItem}
        onClose={() => {
          setIsMilestoneOpen(false);
          setCelebratingItem(null);
        }}
        onSaveReflection={handleSaveReflection}
        onToggleHide={handleToggleHiddenInMemories}
        onAddExpense={handleAddExpense}
        onRemoveExpense={handleRemoveExpense}
      />

      {/* Serendipity Inspiration Sheet */}
      <SerendipitySheet
        isOpen={isSerendipityOpen}
        onClose={() => setIsSerendipityOpen(false)}
        items={items}
        categories={categories}
        onSelectFocus={(item) => {
          const dest: ViewTab = item.startedAt ? 'inprogress' : 'feed';
          setSelectedCategoryId(item.categoryId, dest);
          setCurrentTab(dest);
          setViewingItem(item);
        }}
      />

      {/* In-app notices with Undo (replaces window.alert; there are no confirm dialogs) */}
      <DialogHost />
    </div>
  );
}
