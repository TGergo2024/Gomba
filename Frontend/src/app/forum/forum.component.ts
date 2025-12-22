import {Component, OnInit, OnDestroy } from '@angular/core';
import {FormsModule} from "@angular/forms";
import {NgForOf} from "@angular/common";
import {ForumService} from "../forum.service";
import {HttpClient} from "@angular/common/http";
import {AuthService} from "../auth.service";
import { io, Socket } from 'socket.io-client';
import {UserData} from "../felhasznaloAdatObj";
import {jwtDecode, JwtPayload} from "jwt-decode";




@Component({
  selector: 'app-forum',
  standalone: true,
  imports: [
    FormsModule,
    NgForOf,
  ],
  templateUrl: './forum.component.html',
  styleUrl: './forum.component.css'
})
export class ForumComponent implements OnInit, OnDestroy{

  constructor(protected forumService: ForumService, protected http: HttpClient, protected authService: AuthService) { }

     felhasznalo: UserData = {
        felhasznalonev: '',
        felhasznaloID: '',
        email: '',
        token: ''
      }

    tokenIDjson: any
    messages: string[] = []; // üzenetek
    newMessage: string = ''; // input mező 
    socket: Socket | undefined;
  
  ngOnInit(): void {
    this.tokenIDjson = {"token" : localStorage.getItem('access')}
    const dekodoltToken = jwtDecode(this.tokenIDjson.token) as JwtPayload & { felhasznalonev: string, userId: string }
    this.felhasznalo.felhasznalonev = dekodoltToken.felhasznalonev
    // Szerver kapcsolat
    this.socket = io('http://localhost:3000');

    // Üzenet fogadás
    this.socket.on('chat message', (msg: string) => {
      // Tömb frissítés
      this.messages.push(msg);
    });
  }

  // Üzenet küldés
  sendMessage() {
    if (this.newMessage.trim() && this.socket) {
      this.socket.emit('chat message', this.newMessage);
      this.newMessage = ''; 
    }
  }

  // Kapcsolat bontás oldal elhagyáskor
  ngOnDestroy(): void {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  protected readonly localStorage = localStorage;
}
