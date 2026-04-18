# Semi — Master Your Money with Precision

Semi is a refined, architectural budget tracking application designed to help you organize your finances with clarity and style. Built with an "Editorial Finance" aesthetic, it combines powerful analytics with a minimalist user experience.

---

## 🚀 Getting Started

### 1. Sign In
When you first open Semi, you'll be greeted by the **Landing Screen**. Click on **"Sign in with Google"** to securely authenticate. Your transactions will be private and synced to your Google account.

### 2. Add Your First Transaction
- Click the **"+" (Plus)** button in the center of the bottom navigation bar.
- Use the **Numeric Keypad** to enter an amount.
- Toggle between **Expense** or **Income**.
- Select a **Category** (e.g., Groceries, Dining, Salary).
- Add a **Note** or **Supporting Document** (optional).
- Click **"Add Transaction"** to save.

### 3. Track Your Progress
- **Overview Tab:** View your current Balance, Income summary, and Expense summary. See your most recent activity in the feed.
- **Insights Tab:** Dive deep into your habits with interactive charts. Monitor your **Savings Rate** and see your **Spending by Category**.

---

## 🛠️ How It Works

### Architecture
Semi is a full-stack Progressive Web App (PWA) built with modern web technologies:

- **Frontend:** [React](https://reactjs.org/) & [TypeScript](https://www.typescriptlang.org/) for a robust, type-safe UI.
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) for a bespoke, responsive design system.
- **Animations:** [Motion](https://motion.dev/) for smooth, tactile transitions.
- **Database & Auth:** [Firebase](https://firebase.google.com/) provides high-speed cloud storage and secure user authentication.
- **Visualizations:** [Recharts](https://recharts.org/) for responsive, interactive data visualization.

### Key Technical Features
- **Real-time Synchronization:** We use Firestore's `onSnapshot` listeners. This means if you add a transaction on one device, it appears instantly on any other device where you are logged in.
- **Locale-Aware Formatting:** Monetary values are automatically formatted for the **Indian Rupee (₹)** using `en-IN` standards, ensuring readability (e.g., ₹1,00,000.00).
- **Secure by Design:** All user data is protected by **Firebase Security Rules**. Only you can read or write your transaction documents.
- **Responsive Layout:** The interface adapts gracefully from a mobile-first focused view to a spacious desktop dashboard.

---

## 💎 Design Philosophy
Semi follows the **"Editorial Finance"** principle:
- **Typography over UI:** Bold headers and clear data labeling guide your attention.
- **Intentional Spacing:** Generous whitespace prevents information overload.
- **Tactile Feedback:** Every interaction, from the keypad to the chart tooltips, is designed to feel responsive and physical.

---

© 2026 Semi. Built with precision.
