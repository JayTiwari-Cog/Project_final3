import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ManagerAddUserService, UserBookingData } from '../services/manager-add-user.service';
import { UserService } from '../apiService/userService';
@Component({
  selector: 'app-manager-add-user',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manager-add-user.html',
  styleUrls: ['./manager-add-user.css']
})
export class ManagerAddUserComponent implements OnInit {
  @Output() close = new EventEmitter<void>();
  @Output() userAdded = new EventEmitter<UserBookingData>();

  // Form data properties
  userName: string = '';
  fullName: string = '';
  userEmail: string = '';
  email:string = '';
  userPhone: string = '';
  phone: string = '';

  checkInDate: string = '';
  startDate: string = '';
  checkOutDate: string = '';
  endDate: string = '';
  selectedLocation: string = '';
  selectedHotel: string = '';
  selectedRoomType: string = '';
  numberOfGuests: number = 1;
  numberOfRooms: number = 1;

  // Validation properties
  showFormErrors: boolean = false;

  // Dropdown options (same as maintenance hotels for consistency)
  

  hotels: string[] = [
    'Taj Palace',
    'Ocean View Resort', 
    'City Center Inn',
    'Mountain Lodge',
    'Sunset Beach Hotel',
    'Downtown Business Hotel',
    'Riverside Resort',
    'Garden View Inn',
    'Metropolitan Hotel',
    'Lakeside Resort'
  ];

  roomTypes: string[] = [
    'Single',
    'Double',
    'Delux',
    'Twin',
    'Suite  '
  ];

  today: string = '';

  constructor(private managerAddUserService: ManagerAddUserService, private router: Router, private userService: UserService) {}

  ngOnInit(): void {
    // Initialize today's date
    this.today = this.managerAddUserService.getTodayDate();
  }

  onSubmit(form: any) {

      const createGuest={
        name:this.fullName,
        email:this.email,
        phone:this.phone,
        guestDetails:{
          numberOfPeople:this.numberOfGuests,
          numberOfRooms:this.numberOfRooms,
        }
        }

        const bookingData ={
          userId:sessionStorage.getItem('userId'),
          hotelName:this.selectedHotel,
          phone:this.phone,
          guests:createGuest,
          startDate:this.startDate,
          endDate:this.endDate,
          
        }
      console.log('Submitting booking data:', bookingData);
         
        this.userService.createBookingByManager(bookingData).subscribe({
          next: (response: any) => {
            const bookingId = response.bookingId;
            alert(`User booking created successfully! Booking ID: ${bookingId}`);
            
            this.resetForm(form);
            this.showFormErrors = false;
          },
          error: (error: any) => {
            console.error('Error creating user booking:', error);
            alert('Failed to create user booking. Please try again.');
          }
        });
      
     
  }

  

  areDatesValid(): boolean {
    if (!this.checkInDate || !this.checkOutDate) return false;
    const checkIn = new Date(this.checkInDate);
    const checkOut = new Date(this.checkOutDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return checkIn >= today && checkOut > checkIn;
  }

  getNumberOfNights(): number {
    if (!this.checkInDate || !this.checkOutDate) return 0;
    const checkIn = new Date(this.checkInDate);
    const checkOut = new Date(this.checkOutDate);
    const timeDiff = checkOut.getTime() - checkIn.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  }

  resetForm(form: NgForm) {
    form.resetForm();
    this.userName = '';
    this.userEmail = '';
    this.userPhone = '';
    this.checkInDate = '';
    this.checkOutDate = '';
    this.selectedLocation = '';
    this.selectedHotel = '';
    this.selectedRoomType = '';
    this.numberOfGuests = 1;
    this.numberOfRooms = 1;
    this.showFormErrors = false;
  }

  onClose() {
    this.close.emit();
  }

  goBackToDashboard() {
    this.router.navigate(['/manager/dashboard']);
  }
}
