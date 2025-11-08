import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dash-board',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './dash-board.component.html',
  styleUrls: ['./dash-board.component.css']
})
export class DashBoardComponent implements OnInit, AfterViewInit {
  currentUser: any = null;
  currentTime: string = '';
  societyData: any = null;
  bankData: any = null;
  loading: boolean = true;

  // Chart references
  @ViewChild('maintenanceChart') maintenanceChartRef!: ElementRef;
  @ViewChild('wingChart') wingChartRef!: ElementRef;
  @ViewChild('expenseChart') expenseChartRef!: ElementRef;

  private maintenanceChart: any;
  private wingChart: any;
  private expenseChart: any;

  constructor(private router: Router, private http: HttpClient) {}

  ngOnInit() {
    console.log('Dashboard initialized');
    
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      this.currentUser = JSON.parse(userData);
      this.loadAllData();
    } else {
      this.router.navigate(['/login']);
    }

    this.updateTime();
    setInterval(() => {
      this.updateTime();
    }, 1000);
  }

  ngAfterViewInit() {
    // Charts will be initialized after data is loaded
  }

  loadAllData() {
    // Load society data
    this.http.get<any>('assets/society-data.json').subscribe({
      next: (societyData) => {
        this.societyData = societyData.societyData;
        
        // Load bank data after society data
        this.loadBankData();
      },
      error: (err) => {
        console.error('Error loading society data:', err);
        this.createFallbackSocietyData();
        this.loadBankData();
      }
    });
  }

  loadBankData() {
    this.http.get<any>('assets/bank-data.json').subscribe({
      next: (bankData) => {
        this.bankData = bankData;
        this.loading = false;
        setTimeout(() => {
          this.initializeCharts();
        }, 100);
      },
      error: (err) => {
        console.error('Error loading bank data:', err);
        this.createFallbackBankData();
        this.loading = false;
        setTimeout(() => {
          this.initializeCharts();
        }, 100);
      }
    });
  }

  createFallbackSocietyData() {
    this.societyData = {
      overview: {
        totalMaintenanceCollected: 1250000,
        totalMaintenanceDue: 185000,
        collectionRate: 87.1,
        pendingPayments: 42
      },
      maintenanceDues: [],
      expenses: [],
      wings: []
    };
  }

  createFallbackBankData() {
    this.bankData = {
      bankAccounts: [
        {
          id: 1,
          bankName: "Kotak Mahindra Bank",
          accountNumber: "9812764532107896",
          accountType: "Current Account",
          balance: 2456789,
          branch: "Andheri West, Mumbai"
        },
        {
          id: 2,
          bankName: "Bank of Maharashtra",
          accountNumber: "7645123890654321",
          accountType: "Savings Account",
          balance: 1876543,
          branch: "Pune Main Branch"
        }
      ],
      totalBalance: 4333332
    };
  }

  initializeCharts() {
    if (!this.societyData) return;

    // Destroy existing charts
    if (this.maintenanceChart) this.maintenanceChart.destroy();
    if (this.wingChart) this.wingChart.destroy();
    if (this.expenseChart) this.expenseChart.destroy();

    // Maintenance Status Chart (Pie Chart)
    const statusCounts = this.getMaintenanceStatusCounts();
    this.maintenanceChart = new Chart(this.maintenanceChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Paid', 'Pending', 'Partial', 'Overdue'],
        datasets: [
          {
            data: [statusCounts.paid, statusCounts.pending, statusCounts.partial, statusCounts.overdue],
            backgroundColor: [
              '#28a745', // Green for Paid
              '#ffc107', // Yellow for Pending
              '#17a2b8', // Blue for Partial
              '#dc3545'  // Red for Overdue
            ],
            borderWidth: 2,
            borderColor: '#fff'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Maintenance Payment Status',
            font: {
              size: 16,
              weight: 'bold'
            }
          },
          legend: {
            position: 'bottom'
          }
        }
      }
    });

    // Wing-wise Collection Chart (Bar Chart)
    if (this.societyData.wings && this.societyData.wings.length > 0) {
      this.wingChart = new Chart(this.wingChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: this.societyData.wings.map((wing: any) => wing.name),
          datasets: [
            {
              label: 'Collection Rate %',
              data: this.societyData.wings.map((wing: any) => wing.collectionRate),
              backgroundColor: 'rgba(78, 115, 223, 0.8)',
              borderColor: 'rgba(78, 115, 223, 1)',
              borderWidth: 2,
              borderRadius: 8
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: 'Collection Rate by Wing',
              font: {
                size: 16,
                weight: 'bold'
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              title: {
                display: true,
                text: 'Collection Rate %'
              }
            }
          }
        }
      });
    }

    // Expenses Chart (Pie Chart)
    if (this.societyData.expenses && this.societyData.expenses.length > 0) {
      this.expenseChart = new Chart(this.expenseChartRef.nativeElement, {
        type: 'pie',
        data: {
          labels: this.societyData.expenses.map((expense: any) => expense.category),
          datasets: [
            {
              data: this.societyData.expenses.map((expense: any) => expense.amount),
              backgroundColor: [
                '#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b'
              ],
              borderWidth: 2,
              borderColor: '#fff'
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: 'Monthly Expenses Breakdown',
              font: {
                size: 16,
                weight: 'bold'
              }
            },
            legend: {
              position: 'right'
            }
          }
        }
      });
    }
  }

  getMaintenanceStatusCounts() {
    const counts = { paid: 0, pending: 0, partial: 0, overdue: 0 };
    if (this.societyData?.maintenanceDues) {
      this.societyData.maintenanceDues.forEach((due: any) => {
        counts[due.status.toLowerCase() as keyof typeof counts]++;
      });
    }
    return counts;
  }

  getTotalFlats(): number {
    return this.societyData?.maintenanceDues?.length || 0;
  }

  getPendingPayments(): number {
    return this.societyData?.overview?.pendingPayments || 0;
  }

  getMaskedAccountNumber(accountNumber: string): string {
    return `****${accountNumber.slice(-4)}`;
  }

  getBankLogo(bankName: string): string {
    if (bankName.toLowerCase().includes('kotak')) {
      return '🏦'; // Bank emoji for Kotak
    } else if (bankName.toLowerCase().includes('maharastra')) {
      return '🏛️'; // Building emoji for Maharashtra Bank
    }
    return '💰'; // Default money emoji
  }

  updateTime() {
    this.currentTime = new Date().toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  logout() {
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  getStatusBadgeClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'paid': return 'status-paid';
      case 'pending': return 'status-pending';
      case 'partial': return 'status-partial';
      case 'overdue': return 'status-overdue';
      default: return 'status-default';
    }
  }
  getBankClass(bankName: string): string {
  if (bankName.toLowerCase().includes('kotak')) {
    return 'kotak-logo';
  } else if (bankName.toLowerCase().includes('maharastra')) {
    return 'maharashtra-logo';
  }
  return '';
}

getActiveAccounts(): number {
  return this.bankData?.bankAccounts?.length || 0;
}

  ngOnDestroy() {
    if (this.maintenanceChart) this.maintenanceChart.destroy();
    if (this.wingChart) this.wingChart.destroy();
    if (this.expenseChart) this.expenseChart.destroy();
  }
}