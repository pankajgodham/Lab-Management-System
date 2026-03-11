import { Component, OnInit } from '@angular/core';
import { AdminService, User } from '../services/admin.service';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  loading = false;
  error = '';
  selectedUser: User | null = null;
  showRoleModal = false;
  newRole = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = '';
    
    this.adminService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load users';
        this.loading = false;
        console.error('Error loading users:', err);
      }
    });
  }

  openRoleModal(user: User): void {
    this.selectedUser = user;
    this.newRole = user.role;
    this.showRoleModal = true;
  }

  closeRoleModal(): void {
    this.showRoleModal = false;
    this.selectedUser = null;
  }

  updateRole(): void {
    if (!this.selectedUser) return;

    this.adminService.updateUserRole(this.selectedUser.id, this.newRole).subscribe({
      next: () => {
        this.loadUsers();
        this.closeRoleModal();
        alert('Role updated successfully');
      },
      error: (err) => {
        alert('Failed to update role');
        console.error('Error updating role:', err);
      }
    });
  }

  toggleStatus(user: User): void {
    const newStatus = !user.isActive;
    const action = newStatus ? 'activate' : 'deactivate';
    
    if (confirm(`Are you sure you want to ${action} ${user.fullName}?`)) {
      this.adminService.toggleUserStatus(user.id, newStatus).subscribe({
        next: () => {
          this.loadUsers();
          alert(`User ${action}d successfully`);
        },
        error: (err) => {
          alert(`Failed to ${action} user`);
          console.error('Error toggling status:', err);
        }
      });
    }
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete ${user.fullName}? This action cannot be undone.`)) {
      this.adminService.deleteUser(user.id).subscribe({
        next: () => {
          this.loadUsers();
          alert('User deleted successfully');
        },
        error: (err) => {
          alert('Failed to delete user');
          console.error('Error deleting user:', err);
        }
      });
    }
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'Admin': return 'badge-admin';
      case 'Doctor': return 'badge-doctor';
      case 'Receptionist': return 'badge-technician';
      default: return 'badge-default';
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }
}