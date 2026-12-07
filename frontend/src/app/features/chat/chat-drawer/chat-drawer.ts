import {
  Component,
  ElementRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ChatMessage, PendingAction } from '../chat.model';
import { ChatService } from '../chat.service';
import { MarkdownPipe } from '../markdown.pipe';

const MAX_HISTORY_MESSAGES = 20;

@Component({
  selector: 'app-chat-drawer',
  imports: [FormsModule, MarkdownPipe],
  templateUrl: './chat-drawer.html',
  styleUrl: './chat-drawer.css',
})
export class ChatDrawer {
  private readonly chatService = inject(ChatService);
  private readonly messagesContainer = viewChild<ElementRef<HTMLDivElement>>('messagesContainer');

  public readonly isOpen = signal(false);
  public readonly messages = signal<ChatMessage[]>([]);
  public readonly isLoading = signal(false);
  public readonly pendingAction = signal<PendingAction | null>(null);
  public readonly errorMessage = signal<string | null>(null);
  public readonly inputText = signal('');

  public readonly starterPrompts = [
    'Show dashboard summary',
    'List all departments',
    'Show my profile',
  ];

  constructor() {
    effect(() => {
      this.messages();
      this.isLoading();
      this.pendingAction();

      if (this.isOpen()) {
        queueMicrotask(() => this.scrollToBottom());
      }
    });
  }

  public toggleDrawer(): void {
    this.isOpen.update((open) => !open);
    if (this.isOpen()) {
      queueMicrotask(() => this.scrollToBottom());
    }
  }

  public closeDrawer(): void {
    this.isOpen.set(false);
  }

  public clearChat(): void {
    if (this.isLoading()) {
      return;
    }
    this.messages.set([]);
    this.pendingAction.set(null);
    this.errorMessage.set(null);
  }

  public useStarterPrompt(prompt: string): void {
    if (this.isLoading()) {
      return;
    }
    this.inputText.set(prompt);
    this.sendMessage();
  }

  public onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  public sendMessage(): void {
    const trimmed = this.inputText().trim();
    if (!trimmed || this.isLoading() || this.pendingAction()) {
      return;
    }

    const history = this.messages().slice(-MAX_HISTORY_MESSAGES);
    this.messages.update((items) => [...items, { role: 'user', text: trimmed }]);
    this.inputText.set('');
    this.errorMessage.set(null);
    this.isLoading.set(true);

    this.chatService
      .sendMessage({ message: trimmed, history })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.reply) {
            this.messages.update((items) => [
              ...items,
              { role: 'assistant', text: response.reply },
            ]);
          }
          this.pendingAction.set(response.pendingAction ?? null);
        },
        error: (error: Error) => {
          this.messages.update((items) => items.slice(0, -1));
          if (!this.inputText()) {
            this.inputText.set(trimmed);
          }
          this.errorMessage.set(error.message);
        },
      });
  }

  public confirmPendingAction(): void {
    const action = this.pendingAction();
    if (!action || this.isLoading()) {
      return;
    }

    const history = this.messages().slice(-MAX_HISTORY_MESSAGES);
    this.errorMessage.set(null);
    this.isLoading.set(true);

    this.chatService
      .sendMessage({
        history,
        confirmedAction: {
          toolName: action.toolName,
          args: action.args,
        },
      })
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          if (response.reply) {
            this.messages.update((items) => [
              ...items,
              { role: 'assistant', text: response.reply },
            ]);
          }
          this.pendingAction.set(response.pendingAction ?? null);
        },
        error: (error: Error) => {
          this.errorMessage.set(error.message);
        },
      });
  }

  public cancelPendingAction(): void {
    if (!this.pendingAction() || this.isLoading()) {
      return;
    }

    this.pendingAction.set(null);
    this.messages.update((items) => [
      ...items,
      { role: 'assistant', text: 'Action cancelled.' },
    ]);
  }

  private scrollToBottom(): void {
    const container = this.messagesContainer()?.nativeElement;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }
}
