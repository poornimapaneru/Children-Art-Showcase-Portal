import { useState } from 'react';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Gallery from './pages/Gallery';
import UploadArtwork from './pages/UploadArtwork';
import Community from './pages/Community';
import ParentProfile from './pages/ParentProfile';
import ArtworkDetails from './pages/ArtworkDetails';
import AdminPanel from './pages/AdminPanel';

import './App.css';

function App() {
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('childrenArtUser');
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    const [currentPage, setCurrentPage] = useState('dashboard');
    const [selectedArtworkId, setSelectedArtworkId] = useState(null);

    const handleAuthSuccess = (user) => {
        setCurrentUser(user);
        setCurrentPage('dashboard');
    };

    const handleLogout = () => {
        localStorage.removeItem('childrenArtToken');
        localStorage.removeItem('childrenArtUser');

        setCurrentUser(null);
        setCurrentPage('dashboard');
        setSelectedArtworkId(null);
    };

    const handleNavigate = (page, artworkId = null) => {
        if (page === 'artwork-details') {
            setSelectedArtworkId(artworkId);
        }

        setCurrentPage(page);
    };

    if (!currentUser) {
        return <Login onAuthSuccess={handleAuthSuccess} />;
    }

    if (currentPage === 'dashboard') {
        return (
            <Dashboard
                user={currentUser}
                onNavigate={handleNavigate}
                onLogout={handleLogout}
            />
        );
    }

    if (currentPage === 'gallery') {
        return <Gallery onNavigate={handleNavigate} />;
    }

    if (currentPage === 'upload') {
        return <UploadArtwork onNavigate={handleNavigate} />;
    }

    if (currentPage === 'community') {
        return <Community onNavigate={handleNavigate} />;
    }

    if (currentPage === 'profile') {
        return (
            <ParentProfile
                user={currentUser}
                onNavigate={handleNavigate}
            />
        );
    }

    if (currentPage === 'artwork-details') {
        return (
            <ArtworkDetails
                artworkId={selectedArtworkId}
                onNavigate={handleNavigate}
            />
        );
    }

    if (currentPage === 'admin') {
        if (currentUser.role !== 'admin') {
            return (
                <div className="app-container">
                    <h1>Access Denied</h1>
                    <p>Only administrators can access this page.</p>

                    <button onClick={() => setCurrentPage('dashboard')}>
                        Back to Dashboard
                    </button>
                </div>
            );
        }

        return <AdminPanel onNavigate={handleNavigate} />;
    }

    return (
        <div className="app-container">
            <h1>Little Creators 🎨</h1>

            <p>This page is under development.</p>

            <button onClick={() => setCurrentPage('dashboard')}>
                Back to Dashboard
            </button>
        </div>
    );
}

export default App;