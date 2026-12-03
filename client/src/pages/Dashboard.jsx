import './Dashboard.css';

function Dashboard({ user, onNavigate, onLogout }) {
    const dashboardSections = [
        {
            icon: '🖼️',
            title: 'Artwork Gallery',
            description: 'Explore creative artworks shared by families.',
            page: 'gallery',
            button: 'Explore Gallery',
        },
        {
            icon: '🎨',
            title: 'Upload Artwork',
            description: 'Showcase your child’s latest creative work.',
            page: 'upload',
            button: 'Upload Artwork',
        },
        {
            icon: '💬',
            title: 'Community Forum',
            description: 'Share ideas and connect with other parents.',
            page: 'community',
            button: 'Join Community',
        },
        {
            icon: '👨‍👩‍👧',
            title: 'Parent Profile',
            description: 'Manage your account and child profiles.',
            page: 'profile',
            button: 'View Profile',
        },
    ];

    // Show Admin Panel only to administrators
    if (user?.role === 'admin') {
        dashboardSections.push({
            icon: '🛡️',
            title: 'Admin Panel',
            description: 'Manage users, moderate content and view platform analytics.',
            page: 'admin',
            button: 'Open Admin Panel',
        });
    }

    return (
        <div className="dashboard-page">

            <header className="dashboard-header">
                <div className="dashboard-brand">
                    <span>🎨</span>
                    <h2>Little Creators</h2>
                </div>

                <div className="dashboard-user">
                    <span>
                        Welcome, {user?.name || 'Parent'}!
                    </span>

                    <button onClick={onLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <main className="dashboard-main">

                <section className="dashboard-welcome">
                    <div>
                        <p className="welcome-label">
                            PARENT COMMUNITY PORTAL
                        </p>

                        <h1>
                            Welcome to Little Creators! 🌈
                        </h1>

                        <p>
                            A special space where young creativity
                            is celebrated and parents grow together.
                        </p>
                    </div>

                    <div className="welcome-art">
                        🎨🖌️🌻
                    </div>
                </section>

                <section className="dashboard-intro">
                    <h2>Explore Your Creative Community</h2>

                    <p>
                        Discover artworks, share creative experiences
                        and celebrate every little artist.
                    </p>
                </section>

                <section className="dashboard-grid">

                    {dashboardSections.map((section) => (
                        <div
                            className="dashboard-card"
                            key={section.page}
                        >
                            <div className="dashboard-card-icon">
                                {section.icon}
                            </div>

                            <h3>{section.title}</h3>

                            <p>{section.description}</p>

                            <button
                                onClick={() => onNavigate(section.page)}
                            >
                                {section.button} →
                            </button>
                        </div>
                    ))}

                </section>

                <section className="dashboard-safety">
                    <span>🔒</span>

                    <div>
                        <h3>A Safe Space for Young Creators</h3>

                        <p>
                            Accounts are managed by parents.
                            Shared content is reviewed before
                            appearing publicly.
                        </p>
                    </div>
                </section>

            </main>

            <footer className="dashboard-footer">
                © 2026 Little Creators | Celebrating Creativity
            </footer>

        </div>
    );
}

export default Dashboard;