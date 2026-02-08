# HobbyHub - MERN Stack Web Application

HobbyHub helps people who relocate to a new city reconnect with their favorite activities or sports by finding local groups or clubs nearby.

## 🚀 Features

- **Create Groups**: Start your own community around your favorite activity
- **Find Groups**: Discover existing groups in your area
- **Relocation Mode**: Perfect for people who've moved to new cities
- **Connect with Locals**: Direct integration with WhatsApp/Telegram groups
- **Verified Groups**: Trusted and verified community groups
- **Responsive Design**: Modern UI with TailwindCSS

## 🏗️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **RESTful API** endpoints
- **CORS** enabled for frontend communication

### Frontend
- **React.js** with functional components and hooks
- **React Router** for navigation
- **TailwindCSS** for styling
- **Axios** for API calls

## 📁 Project Structure

```
HobbyHub/
├── backend/
│   ├── models/
│   │   └── Group.js
│   ├── routes/
│   │   └── groups.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.js
│   │   ├── pages/
│   │   │   ├── Home.js
│   │   │   ├── CreateGroup.js
│   │   │   ├── FindGroup.js
│   │   │   └── RelocationMode.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── index.css
│   │   └── index.js
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start MongoDB (if running locally):
   ```bash
   # On Windows
   mongod
   
   # On macOS/Linux
   sudo systemctl start mongod
   ```

4. Start the backend server:
   ```bash
   npm start
   ```

   The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:3000`

## 🔌 API Endpoints

### Groups
- `GET /api/groups` - Get all groups
- `GET /api/groups?city=&activity=` - Filter groups by city and activity
- `POST /api/groups` - Create a new group
- `GET /api/groups/relocation?fromCity=&toCity=` - Get groups for relocation mode

### Health Check
- `GET /api/health` - Check if API is running

## 📊 Database Schema

### Group Model
```javascript
{
  location: String,        // City or area
  activity: String,        // Activity name (e.g., Football, Painting)
  groupName: String,       // Group name
  description: String,     // Group description with contact info
  verified: Boolean,       // Whether it's a verified club
  createdAt: Date         // Creation timestamp
}
```

## 🎨 UI Features

- **Modern Design**: Clean, responsive interface with TailwindCSS
- **Navigation**: Easy navigation between different sections
- **Search Functionality**: Filter groups by location and activity
- **Group Cards**: Beautiful cards displaying group information
- **Contact Integration**: Direct links to WhatsApp/Telegram groups
- **Verification Badges**: Visual indicators for verified groups
- **Loading States**: Smooth loading animations
- **Error Handling**: User-friendly error messages

## 🚀 Usage Examples

### Creating a Group
1. Navigate to "Create Group"
2. Fill in location, activity, group name, and description
3. Optionally mark as verified
4. Submit to create the group

### Finding Groups
1. Navigate to "Find Group"
2. Enter location and/or activity
3. Browse through matching groups
4. Click "Connect with Locals" to join

### Relocation Mode
1. Navigate to "Relocation Mode"
2. Enter your previous and current cities
3. Optionally specify your favorite activities
4. Find groups in your new city

## 🔧 Development

### Adding New Features
1. Backend: Add routes in `backend/routes/`
2. Frontend: Add components in `frontend/src/components/`
3. Pages: Add pages in `frontend/src/pages/`

### Styling
- Uses TailwindCSS utility classes
- Custom color scheme defined in `tailwind.config.js`
- Responsive design with mobile-first approach

## 📝 Notes

- The application uses MongoDB for data persistence
- CORS is enabled for frontend-backend communication
- All API calls are handled through the `api.js` service
- The app is fully responsive and works on all devices
- Contact information is extracted from group descriptions using regex

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.
