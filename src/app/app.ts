import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatWidget } from './chat-widget/chat-widget';

@Component({
  imports: [RouterOutlet, ChatWidget],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {}
