import { useState, useEffect, useRef } from "react";
import { Workout } from "../types";
import { workoutClipboard } from "../lib/workoutClipboard";
import { useDialogs } from "./ui/Dialogs";

interface CalendarProps {
  workouts: Workout[];
  onDateSelect: (date: string) => void;
  onWorkoutView: (workout: Workout) => void;
  onWorkoutSelect: (workout: Workout) => void;
  onPasteWorkouts?: (workouts: Workout[]) => void;
}

// Workout type classification arrays
const CARDIO_KEYWORDS = [
  'cardio', 'running', 'cycling', 'swimming', 'hiit', 'aerobic',
  'endurance', 'marathon', 'sprint', 'bike', 'treadmill', 'elliptical',
  'rowing', 'dance', 'zumba', 'spin', 'crossfit', 'conditioning'
];

// Function to determine workout type based on title
const getWorkoutType = (workoutName: string): 'strength' | 'cardio' => {
  const lowerName = workoutName.toLowerCase();
  
  // Check for cardio keywords first
  const hasCardioKeyword = CARDIO_KEYWORDS.some(keyword => lowerName.includes(keyword));
  if (hasCardioKeyword) {
    return 'cardio';
  }
  
  // Default to strength training
  return 'strength';
};

// Function to get workout colors based on completion status and type
const getWorkoutColors = (workout: Workout) => {
  if (workout.isCompleted) {
    return {
      bg: 'bg-emerald-600',
      hover: 'hover:bg-emerald-500'
    };
  }
  
  const workoutType = getWorkoutType(workout.name);
  if (workoutType === 'cardio') {
    return {
      bg: 'bg-accent-soft',
      hover: 'hover:bg-accent'
    };
  } else {
    return {
      bg: 'bg-accent',
      hover: 'hover:bg-accent-soft'
    };
  }
};

export default function Calendar({ workouts, onDateSelect, onWorkoutView, onWorkoutSelect, onPasteWorkouts }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const mobileWeekContainerRef = useRef<HTMLDivElement | null>(null);
  const todayRef = useRef<HTMLDivElement | null>(null);
  const { choose } = useDialogs();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const container = mobileWeekContainerRef.current;
    const todayElement = todayRef.current;

    if (!container || !todayElement) return;

    const containerRect = container.getBoundingClientRect();
    const todayRect = todayElement.getBoundingClientRect();
    const isVisible = todayRect.top >= containerRect.top && todayRect.bottom <= containerRect.bottom;

    if (!isVisible) {
      const scrollTarget = todayElement.offsetTop - container.clientHeight / 2 + todayElement.clientHeight / 2;
      container.scrollTo({
        top: Math.max(scrollTarget, 0),
        behavior: 'smooth'
      });
    }
  }, [currentDate]);

  const handlePasteToDate = (date: string) => {
    if (!workoutClipboard.hasClipboardData() || !onPasteWorkouts) return;

    const pastedWorkouts = workoutClipboard.pasteWorkouts(date);
    if (pastedWorkouts.length > 0) {
      onPasteWorkouts(pastedWorkouts); // the dashboard shows the result toast
    }
  };

  const handleDateClick = async (date: string) => {
    const existingWorkout = getWorkoutForDate(date);

    if (onPasteWorkouts && !existingWorkout && workoutClipboard.hasClipboardData()) {
      // Something is copied and the day is free: paste it or start a new workout
      const clipboardSummary = workoutClipboard.getClipboardSummary();
      const choice = await choose<'paste' | 'new'>({
        title: new Date(date).toLocaleDateString(),
        message: `You have "${clipboardSummary}" copied.`,
        actions: [
          { label: `Paste "${clipboardSummary}"`, value: 'paste', variant: 'primary' },
          { label: 'New workout', value: 'new', variant: 'secondary' },
        ],
      });
      if (choice === 'paste') {
        handlePasteToDate(date);
        return;
      }
      if (choice === null) return; // cancelled
    }

    // Default behavior - create new workout
    onDateSelect(date);
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    // Adjust for Monday start: Monday = 0, Tuesday = 1, ..., Sunday = 6
    return firstDay === 0 ? 6 : firstDay - 1;
  };

  const formatDate = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getWorkoutForDate = (date: string) => {
    return workouts.find(w => w.date === date);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(prev.getDate() + (direction === 'next' ? 7 : -7));
      return newDate;
    });
  };

  const getCurrentWeekDays = () => {
    const today = new Date(currentDate);
    const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    // Adjust for Monday start: Monday = 0, Tuesday = 1, ..., Sunday = 6
    const adjustedDayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - adjustedDayOfWeek);
    
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      weekDays.push(day);
    }
    
    return weekDays;
  };

  const renderMobileWeekView = () => {
    const weekDays = getCurrentWeekDays();
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    return weekDays.map((day, index) => {
      const dateString = formatDate(day.getFullYear(), day.getMonth(), day.getDate());
      const workout = getWorkoutForDate(dateString);
      const isToday = new Date().toDateString() === day.toDateString();
      
      return (
        <div
          key={dateString}
          ref={isToday ? todayRef : undefined}
          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
            isToday
              ? 'bg-surface border-accent shadow-lg'
              : 'bg-panel border-subtle hover:bg-surface'
          }`}
          onClick={() => handleDateClick(dateString)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-center">
                <div className={`text-xs font-medium ${isToday ? 'text-accent' : 'text-muted'}`}>
                  {dayNames[index]}
                </div>
                <div className={`text-lg font-bold ${isToday ? 'text-accent' : 'text-heading'}`}>
                  {day.getDate()}
                </div>
              </div>
              
              {workout && (
                <div className="flex-1">
                  <div
                    className={`p-2 rounded-lg text-sm font-medium text-white ${
                      getWorkoutColors(workout).bg
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onWorkoutView(workout);
                    }}
                  >
                    <div className="font-semibold">{workout.name}</div>
                    <div className="text-xs opacity-90">
                      {workout.exercises.length} exercises
                      {workout.isCompleted && ' ✓'}
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {workout && (
              <button
                className="text-xs text-muted hover:text-accent transition-colors px-2 py-1 rounded"
                onClick={(e) => {
                  e.stopPropagation();
                  onWorkoutSelect(workout);
                }}
              >
                Edit
              </button>
            )}
          </div>
          
          {!workout && (
            <div className="text-center text-muted text-sm mt-2">
              Tap to add workout
            </div>
          )}
        </div>
      );
    });
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    
    const days = [];
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    // Day headers
    for (let i = 0; i < dayNames.length; i++) {
      days.push(
        <div key={`header-${i}`} className="p-2 text-center text-muted text-sm font-medium">
          {dayNames[i]}
        </div>
      );
    }

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = formatDate(year, month, day);
      const workout = getWorkoutForDate(dateString);
      const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

      days.push(
        <div
          key={day}
          className={`p-3 min-h-[6.25rem] border rounded-md cursor-pointer transition-colors ${
            isToday
              ? 'border-accent bg-surface shadow-lg'
              : 'border-subtle bg-panel hover:bg-surface'
          }`}
          onClick={() => handleDateClick(dateString)}
        >
          <div className="flex h-full flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className={isToday ? 'text-accent font-semibold' : 'text-heading'}>
                {day}
              </span>
              {workout && (
                <button
                  className="ml-2 text-xs text-muted hover:text-accent transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onWorkoutSelect(workout);
                  }}
                >
                  Edit
                </button>
              )}
            </div>

            {workout ? (
              <div
                className={`flex-1 rounded p-2 text-xs text-white ${getWorkoutColors(workout).bg} ${getWorkoutColors(workout).hover}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onWorkoutView(workout);
                }}
              >
                <div className="truncate text-sm font-medium">{workout.name}</div>
                <div className="mt-1 opacity-80">
                  {workout.exercises.length} exercises
                  {workout.isCompleted && ' ✓'}
                </div>
              </div>
            ) : (
              <div className="mt-auto text-xs text-muted">
                Click to add workout
              </div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getCurrentWeekRange = () => {
    const weekDays = getCurrentWeekDays();
    const startDay = weekDays[0].getDate();
    const endDay = weekDays[6].getDate();
    const startMonth = weekDays[0].getMonth();
    const endMonth = weekDays[6].getMonth();
    
    if (startMonth === endMonth) {
      return `${monthNames[startMonth]} ${startDay}-${endDay}`;
    } else {
      return `${monthNames[startMonth]} ${startDay} - ${monthNames[endMonth]} ${endDay}`;
    }
  };

  return (
    <div className="bg-panel border border-subtle rounded-lg p-6 shadow-lg flex flex-col h-full overflow-hidden">
      {/* Desktop View */}
      <div className="hidden md:block">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-heading">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 rounded-md bg-input border border-subtle hover:bg-panel transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 rounded-md bg-input border border-subtle hover:bg-panel transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {renderCalendar()}
        </div>
      </div>

      {/* Mobile View */}
      <div className="md:hidden flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-heading">
            {getCurrentWeekRange()} {currentDate.getFullYear()}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 rounded-md bg-input border border-subtle hover:bg-panel transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={() => navigateWeek('next')}
              className="p-2 rounded-md bg-input border border-subtle hover:bg-panel transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref={mobileWeekContainerRef}
          className="flex-1 overflow-y-auto space-y-2 pr-1 -mr-1"
        >
          {renderMobileWeekView()}
        </div>
      </div>

      <div className="mt-4 text-sm text-muted shrink-0">
        <div className="flex items-center space-x-4 flex-wrap">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-emerald-500 rounded mr-2"></div>
            Completed
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-accent rounded mr-2"></div>
            Strength Training
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-accent-soft rounded mr-2"></div>
            Cardio
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 border border-accent rounded mr-2"></div>
            Today
          </div>
        </div>
      </div>
    </div>
  );
}
