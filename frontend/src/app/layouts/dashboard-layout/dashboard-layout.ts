import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '../../shared/components/header/header';
import { Sidebar } from '../../shared/components/sidebar/sidebar';
import { ChatDrawer } from '../../features/chat/chat-drawer/chat-drawer';


@Component({
  selector: 'app-dashboard-layout',
  imports: [RouterOutlet, Header, Sidebar, ChatDrawer],
  templateUrl: './dashboard-layout.html',
  styleUrl: './dashboard-layout.css',
})
export class DashboardLayout {}
