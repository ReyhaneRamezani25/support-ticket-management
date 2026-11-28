import { Component } from '@angular/core';
import { PersianDatePipe } from '../../pipes/persian-date-pipe';
import { inject } from '@angular/core';
import { Auth } from '../../../features/auth/services/auth';
import { ProfileModal } from '../../../features/profile/components/profile-modal/profile-modal';
@Component({
  selector: 'app-header',
  imports: [PersianDatePipe,ProfileModal],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  today = new Date();

  auth = inject(Auth);
  currentUser = this.auth.getCurrentUser();
  showProfileModal = false;

  openProfileModal(){
    this.showProfileModal = true;
  }

  closeProfileModal(){
    this.showProfileModal = false;
  }
  
  findSuitableprofile(){
    if(this.currentUser?.role==='admin'){
      return 'assets/admin-profile.png';
    }
    else if(this.currentUser?.role==='support_agent'){
      return 'assets/agent-profile.png';
    }
    else{
      return 'assets/user-profile.png';
    }
  }

}
