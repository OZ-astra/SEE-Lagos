# Kitchen Display System (KDS)

A real-time kitchen order management system built with React, TypeScript, and Tailwind CSS. This system integrates with Airtable for data storage and sends webhook notifications to n8n for workflow automation.

## 🚀 Features

- **Real-time Order Management**: View and manage orders across multiple statuses (New, Accepted, Rejected, Completed)
- **Timer System**: 
  - Customizable preparation time selection
  - Visual countdown timer with color-coding
  - Automatic webhook notifications at key milestones (start, 50%, expired)
  - Audio alerts for timer events
- **Order Workflow**:
  - Accept orders with preparation time
  - Reject orders with reason selection
  - Mark orders as complete
  - Add kitchen notes to orders
- **Airtable Integration**: 
  - Automatic syncing with Airtable database
  - Real-time updates to order status
  - Persistent storage of order data
- **Webhook Notifications**: 
  - Automated notifications to n8n workflow
  - Status change alerts
  - Timer milestone events
  - Retry logic for failed webhooks
- **Customer Notes**: View special requests and dietary requirements
- **Completed Orders**: 24-hour retention of completed orders
- **Auto-refresh**: Automatic order updates every 5 seconds

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js (v18 or higher)
- npm or yarn
- Airtable account with API access
- n8n webhook endpoint (optional but recommended)

## 🔧 Installation

1. **Clone or download this repository**

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   - Copy `.env.example` to `.env`
   - Update the values with your credentials:
     ```env
     VITE_AIRTABLE_API_KEY=your_airtable_api_key
     VITE_AIRTABLE_BASE_ID=your_base_id
     VITE_AIRTABLE_TABLE_NAME=Profile
     VITE_WEBHOOK_URL=https://n8n.graceagent.co/webhook/kitchen-update
     VITE_REFRESH_INTERVAL=5000
     VITE_COMPLETED_RETENTION_HOURS=24
     ```

4. **Add audio files** (optional):
   - Place your audio files in `public/sounds/`:
     - `timer-expired.mp3` - Plays when timer reaches 0:00
     - `timer-halfway.mp3` - Plays when timer reaches 50%
   - If you don't add audio files, the system will still work but without sound alerts

## 🏃‍♂️ Running the Application

### Development Mode
```bash
npm run dev
```
The application will be available at `http://localhost:3000`

### Build for Production
```bash
npm run build
```
This creates an optimized build in the `dist` folder.

### Preview Production Build
```bash
npm run preview
```

## 📊 Airtable Setup

Your Airtable table should have the following fields:

| Field Name | Type | Description |
|------------|------|-------------|
| Customer Name | Single line text | Customer's name |
| Phone Number | Phone number | Customer's phone |
| Table Name | Single line text | Table identifier (e.g., "Table 6") |
| Order Items | Long text | JSON string of order items |
| Total Amount | Number | Total order amount |
| Status | Single select | Order status (new/accepted/rejected/completed) |
| Chat ID | Single line text | Chat identifier for notifications |
| Customer Notes | Long text | Special requests or dietary requirements |
| Kitchen Notes | Long text | Notes added by kitchen staff |

### Example Order Items Format
```json
[
  {
    "name": "Soft Drinks",
    "quantity": 2,
    "price": 1000
  },
  {
    "name": "Chicken Rice",
    "quantity": 1,
    "price": 5000
  }
]
```

## 🔗 Webhook Integration

The system sends webhook notifications to your n8n endpoint with the following payload structure:

### Status Change Webhook
```json
{
  "Customer Name": "John Doe",
  "Chat ID": "chat123",
  "orderId": "rec123abc",
  "Table Name": "Table 6",
  "Status": "accepted",
  "Order Items": "[...]",
  "Total Amount": 2000,
  "Timer": 15,
  "Message": "Order accepted with 15 minutes preparation time",
  "Kitchen Notes": "Extra spicy",
  "preparationTime": 15,
  "estimatedReadyTime": "2025-02-11T15:30:00Z",
  "timestamp": "2025-02-11T15:15:00Z"
}
```

### Timer Milestone Webhooks
The system sends three additional webhooks for timer events:

1. **Timer Set** (when order is accepted):
```json
{
  "timerEvent": "timer_set",
  "remainingMinutes": 15,
  "totalPreparationMinutes": 15,
  "Message": "Timer timer_set for order rec123abc"
}
```

2. **Timer Halfway** (at 50%):
```json
{
  "timerEvent": "timer_halfway",
  "remainingMinutes": 7.5,
  "totalPreparationMinutes": 15
}
```

3. **Timer Expired** (at 0:00):
```json
{
  "timerEvent": "timer_expired",
  "remainingMinutes": 0,
  "totalPreparationMinutes": 15
}
```

## 🎨 UI Features

### Order Columns
- **New Orders**: Incoming orders with preparation time selection
- **Accepted**: Orders being prepared with active countdown timers
- **Rejected**: Orders that couldn't be fulfilled with rejection reasons
- **Completed**: Recently completed orders (retained for 24 hours)

### Timer Color Coding
- 🟢 Green: > 50% time remaining
- 🟡 Yellow: 20-50% time remaining
- 🔴 Red: < 20% time remaining
- 🔴 Red + Pulsing: Timer expired

### Keyboard Shortcuts
- `Space`: Manual refresh
- `F`: Toggle fullscreen

## 🔄 Auto-Refresh

The system automatically fetches new orders from Airtable every 5 seconds. Timer states are preserved during refresh using localStorage.

## 🐛 Troubleshooting

### Common Issues

1. **Orders not appearing**:
   - Check Airtable API key and Base ID in `.env`
   - Verify table name matches exactly (case-sensitive)
   - Check browser console for error messages

2. **Webhook failing with 500 error**:
   - Verify webhook URL is correct
   - Check that n8n workflow is active
   - Review the webhook payload structure
   - Check n8n logs for detailed error messages

3. **Timer not starting**:
   - Ensure preparation time is selected before accepting
   - Check browser console for errors
   - Verify timer state in localStorage

4. **Audio not playing**:
   - Ensure audio files are in `public/sounds/`
   - Check browser's autoplay policies
   - Try interacting with the page first (browser requirement)

## 📱 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Import the repository in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Render
1. Create a new Web Service
2. Connect your repository
3. Add environment variables
4. Deploy

### Netlify
1. Push to GitHub
2. Import in Netlify
3. Add environment variables
4. Deploy

## 🔒 Security Notes

- Never commit your `.env` file to version control
- Keep your Airtable API key secure
- Use environment variables for all sensitive data
- Consider implementing authentication for production use

## 📝 Project Structure

```
kitchen-display-system/
├── public/
│   └── sounds/                  # Audio files for alerts
├── src/
│   ├── components/              # React components
│   │   ├── KitchenDashboard.tsx # Main dashboard
│   │   ├── OrderCard.tsx        # Individual order card
│   │   ├── Timer.tsx            # Countdown timer
│   │   ├── RejectionModal.tsx   # Rejection reason modal
│   │   └── CompletedOrders.tsx  # Completed orders section
│   ├── hooks/                   # Custom React hooks
│   │   ├── useOrders.ts         # Order management
│   │   └── useTimer.ts          # Timer logic
│   ├── services/                # API services
│   │   ├── airtable.ts          # Airtable integration
│   │   └── webhook.ts           # Webhook notifications
│   ├── types/                   # TypeScript types
│   │   └── index.ts             # Type definitions
│   ├── utils/                   # Utility functions
│   │   └── helpers.ts           # Helper functions
│   ├── App.tsx                  # Main app component
│   ├── main.tsx                 # Entry point
│   └── index.css                # Global styles
├── .env                         # Environment variables (gitignored)
├── .env.example                 # Environment template
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── tailwind.config.js           # Tailwind CSS config
├── vite.config.ts               # Vite config
└── README.md                    # This file
```

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Verify Airtable and webhook configurations
4. Check that all environment variables are set correctly

## 📄 License

This project is proprietary software. All rights reserved.

## 🙏 Credits

Built with:
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Vite](https://vitejs.dev/)
- [Airtable API](https://airtable.com/developers/web/api/introduction)
- [React Router](https://reactrouter.com/)
- [Axios](https://axios-http.com/)
- [Sonner](https://sonner.emilkowal.ski/) (Toast notifications)
- [Lucide React](https://lucide.dev/) (Icons)
