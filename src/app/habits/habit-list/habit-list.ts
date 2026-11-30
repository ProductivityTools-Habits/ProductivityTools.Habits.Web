import { CommonModule } from '@angular/common';
import { Component, OnDestroy } from '@angular/core';
import { Habit } from '../../models/habit';
import { HabitsService } from '../habits.service';
import { Subscription } from 'rxjs';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-habit-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './habit-list.html',
  styleUrl: './habit-list.css'
})
export class HabitList implements OnDestroy {
  habits: Habit[] | null = null;
  /** Index of the row currently being dragged, or null. */
  dragIndex: number | null = null;
  /** Index of the row the dragged item is hovering over, or null. */
  overIndex: number | null = null;
  saving = false;

  private subscription: Subscription;

  constructor(private habitsService: HabitsService) {
    this.subscription = this.habitsService.getHabitsObservable().subscribe(habits => {
      // Server already returns habits ordered by sortOrder; sort defensively anyway.
      this.habits = [...habits].sort((a, b) => (a.sortOrder - b.sortOrder) || (a.id - b.id));
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  public onDelete(habit: Habit): void {
    if (!confirm(`Delete habit "${habit.name}"?`)) {
      return;
    }
    this.habitsService.deleteHabit(Number(habit.id)).subscribe({
      error: (error) => console.error('error deleting habit', error)
    });
  }

  // ---- Drag & drop (native HTML5) ----

  onDragStart(event: DragEvent, index: number): void {
    this.dragIndex = index;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      // Firefox requires some data to be set for the drag to start.
      event.dataTransfer.setData('text/plain', String(index));
    }
  }

  onDragOver(event: DragEvent, index: number): void {
    if (this.dragIndex === null) {
      return;
    }
    event.preventDefault(); // allow drop
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    this.overIndex = index;
  }

  onDrop(event: DragEvent, index: number): void {
    event.preventDefault();
    if (this.dragIndex !== null && this.dragIndex !== index) {
      this.move(this.dragIndex, index);
    }
    this.resetDrag();
  }

  onDragEnd(): void {
    this.resetDrag();
  }

  private resetDrag(): void {
    this.dragIndex = null;
    this.overIndex = null;
  }

  // ---- Keyboard / touch friendly fallback ----

  moveUp(index: number): void {
    if (index > 0) {
      this.move(index, index - 1);
    }
  }

  moveDown(index: number): void {
    if (this.habits && index < this.habits.length - 1) {
      this.move(index, index + 1);
    }
  }

  /** Moves the habit at `from` to position `to`, updates the view and persists the order. */
  private move(from: number, to: number): void {
    if (!this.habits) {
      return;
    }
    const reordered = [...this.habits];
    const [item] = reordered.splice(from, 1);
    reordered.splice(to, 0, item);
    this.habits = reordered; // optimistic update
    this.persistOrder(reordered);
  }

  private persistOrder(habits: Habit[]): void {
    this.saving = true;
    const ids = habits.map(h => Number(h.id));
    this.habitsService.reorderHabits(ids).subscribe({
      next: () => this.saving = false,
      error: (error) => {
        this.saving = false;
        console.error('error saving habit order', error);
      }
    });
  }
}
