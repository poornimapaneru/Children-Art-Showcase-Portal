import { useEffect, useState } from 'react';
import API_BASE_URL from '../api';
import './AdminPanel.css';

function AdminPanel({ onNavigate }) {
    const [activeTab, setActiveTab] = useState('overview');

    const [analytics, setAnalytics] = useState({});
    const [artworks, setArtworks] = useState([]);
    const [discussions, setDiscussions] = useState([]);
    const [comments, setComments] = useState([]);
    const [reports, setReports] = useState([]);
    const [users, setUsers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem('childrenArtToken')}`,
        'Content-Type': 'application/json'
    });

    // Fetch All Admin Data
    const fetchAdminData = async () => {
        try {
            setLoading(true);
            setError('');

            const requests = await Promise.all([
                fetch(`${API_BASE_URL}/admin/analytics`, {
                    headers: getHeaders()
                }),
                fetch(`${API_BASE_URL}/admin/pending-content`, {
                    headers: getHeaders()
                }),
                fetch(`${API_BASE_URL}/admin/reports`, {
                    headers: getHeaders()
                }),
                fetch(`${API_BASE_URL}/admin/users`, {
                    headers: getHeaders()
                })
            ]);

            const results = await Promise.all(
                requests.map((response) => response.json())
            );

            for (let i = 0; i < requests.length; i++) {
                if (!requests[i].ok || !results[i].success) {
                    throw new Error(
                        results[i].message || 'Unable to load admin data.'
                    );
                }
            }

            // Analytics
            setAnalytics(results[0].analytics || {});

            // Pending Content
            setArtworks(
                results[1].pendingContent?.artworks || []
            );

            setDiscussions(
                results[1].pendingContent?.discussions || []
            );

            setComments(
                results[1].pendingContent?.comments || []
            );

            // Reports
            setReports(results[2].reports || []);

            // Users
            setUsers(results[3].users || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdminData();
    }, []);

    // Approve or Reject Content
    const reviewContent = async (type, id, status) => {
        try {
            setError('');
            setMessage('');

            const response = await fetch(
                `${API_BASE_URL}/admin/${type}/${id}/review`,
                {
                    method: 'PATCH',
                    headers: getHeaders(),
                    body: JSON.stringify({
                        status,
                        ...(status === 'rejected'
                            ? {
                                rejectionReason:
                                    'Content does not meet community guidelines.'
                            }
                            : {})
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Review action failed.'
                );
            }

            setMessage(`Content ${status} successfully.`);

            await fetchAdminData();

        } catch (err) {
            setError(err.message);
        }
    };

    // Update Report Status
    const updateReport = async (id, status) => {
        try {
            setError('');
            setMessage('');

            const response = await fetch(
                `${API_BASE_URL}/admin/reports/${id}/status`,
                {
                    method: 'PATCH',
                    headers: getHeaders(),
                    body: JSON.stringify({
                        status,
                        adminNote: `Report marked as ${status}.`
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to update report.'
                );
            }

            setMessage('Report status updated successfully.');

            await fetchAdminData();

        } catch (err) {
            setError(err.message);
        }
    };

    // Activate or Deactivate User
    const updateUser = async (id, isActive) => {
        try {
            setError('');
            setMessage('');

            const response = await fetch(
                `${API_BASE_URL}/admin/users/${id}/status`,
                {
                    method: 'PATCH',
                    headers: getHeaders(),
                    body: JSON.stringify({ isActive })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to update user.'
                );
            }

            setMessage('User status updated successfully.');

            await fetchAdminData();

        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) {
        return (
            <div className="admin-loading">
                Loading Admin Panel...
            </div>
        );
    }

    return (
        <div className="admin-panel">

            <header className="admin-header">
                <div>
                    <h1>🛡️ Admin Panel</h1>
                    <p>
                        Manage the Children Creative Art Showcase Portal.
                    </p>
                </div>

                <button onClick={() => onNavigate('dashboard')}>
                    ← Dashboard
                </button>
            </header>

            <main className="admin-main">

                {error && (
                    <div className="admin-error">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="admin-success">
                        {message}
                    </div>
                )}

                {/* Admin Navigation Tabs */}

                <nav className="admin-tabs">
                    {[
                        ['overview', 'Overview'],
                        ['artworks', 'Artworks'],
                        ['discussions', 'Discussions'],
                        ['comments', 'Comments'],
                        ['reports', 'Reports'],
                        ['users', 'Users']
                    ].map(([tab, label]) => (
                        <button
                            key={tab}
                            className={
                                activeTab === tab ? 'active' : ''
                            }
                            onClick={() => setActiveTab(tab)}
                        >
                            {label}
                        </button>
                    ))}
                </nav>

                {/* Overview and Analytics */}

                {activeTab === 'overview' && (
                    <section className="admin-section">

                        <h2>Platform Analytics</h2>

                        <div className="analytics-grid">

                            {[
                                [
                                    'Total Users',
                                    analytics.users?.total
                                ],
                                [
                                    'Parents',
                                    analytics.users?.parents
                                ],
                                [
                                    'Active Users',
                                    analytics.users?.active
                                ],
                                [
                                    'Total Artworks',
                                    analytics.artworks?.total
                                ],
                                [
                                    'Pending Artworks',
                                    analytics.artworks?.pending
                                ],
                                [
                                    'Total Discussions',
                                    analytics.discussions?.total
                                ],
                                [
                                    'Pending Comments',
                                    analytics.comments?.pending
                                ],
                                [
                                    'Total Reports',
                                    analytics.reports?.total
                                ]
                            ].map(([label, value]) => (
                                <div
                                    className="analytics-card"
                                    key={label}
                                >
                                    <h3>{value ?? 0}</h3>
                                    <p>{label}</p>
                                </div>
                            ))}

                        </div>

                        <button
                            className="admin-refresh"
                            onClick={fetchAdminData}
                        >
                            Refresh Data
                        </button>

                    </section>
                )}

                {/* Pending Artworks */}

                {activeTab === 'artworks' && (
                    <section className="admin-section">

                        <h2>Pending Artwork Approval</h2>

                        {artworks.length === 0 ? (
                            <p>No pending artworks.</p>
                        ) : (
                            artworks.map((item) => (
                                <article
                                    className="admin-item"
                                    key={item._id}
                                >
                                    <h3>{item.title}</h3>

                                    <p>{item.description}</p>

                                    <p>
                                        Category: {item.category}
                                    </p>

                                    {item.image?.url && (
                                        <img
                                            src={item.image.url}
                                            alt={item.title}
                                        />
                                    )}

                                    <div className="admin-actions">

                                        <button
                                            onClick={() =>
                                                reviewContent(
                                                    'artworks',
                                                    item._id,
                                                    'approved'
                                                )
                                            }
                                        >
                                            Approve
                                        </button>

                                        <button
                                            className="reject-button"
                                            onClick={() =>
                                                reviewContent(
                                                    'artworks',
                                                    item._id,
                                                    'rejected'
                                                )
                                            }
                                        >
                                            Reject
                                        </button>

                                    </div>
                                </article>
                            ))
                        )}

                    </section>
                )}

                {/* Pending Discussions */}

                {activeTab === 'discussions' && (
                    <section className="admin-section">

                        <h2>Pending Discussions</h2>

                        {discussions.length === 0 ? (
                            <p>No pending discussions.</p>
                        ) : (
                            discussions.map((item) => (
                                <article
                                    className="admin-item"
                                    key={item._id}
                                >
                                    <h3>{item.title}</h3>

                                    <p>{item.content}</p>

                                    <p>
                                        Topic: {item.topic}
                                    </p>

                                    <div className="admin-actions">

                                        <button
                                            onClick={() =>
                                                reviewContent(
                                                    'discussions',
                                                    item._id,
                                                    'approved'
                                                )
                                            }
                                        >
                                            Approve
                                        </button>

                                        <button
                                            className="reject-button"
                                            onClick={() =>
                                                reviewContent(
                                                    'discussions',
                                                    item._id,
                                                    'rejected'
                                                )
                                            }
                                        >
                                            Reject
                                        </button>

                                    </div>
                                </article>
                            ))
                        )}

                    </section>
                )}

                {/* Pending Comments */}

                {activeTab === 'comments' && (
                    <section className="admin-section">

                        <h2>Pending Comments</h2>

                        {comments.length === 0 ? (
                            <p>No pending comments.</p>
                        ) : (
                            comments.map((item) => (
                                <article
                                    className="admin-item"
                                    key={item._id}
                                >
                                    <p>{item.content}</p>

                                    <div className="admin-actions">

                                        <button
                                            onClick={() =>
                                                reviewContent(
                                                    'comments',
                                                    item._id,
                                                    'approved'
                                                )
                                            }
                                        >
                                            Approve
                                        </button>

                                        <button
                                            className="reject-button"
                                            onClick={() =>
                                                reviewContent(
                                                    'comments',
                                                    item._id,
                                                    'rejected'
                                                )
                                            }
                                        >
                                            Reject
                                        </button>

                                    </div>
                                </article>
                            ))
                        )}

                    </section>
                )}

                {/* Reports Management */}

                {activeTab === 'reports' && (
                    <section className="admin-section">

                        <h2>Content Reports</h2>

                        {reports.length === 0 ? (
                            <p>No reports available.</p>
                        ) : (
                            reports.map((item) => (
                                <article
                                    className="admin-item"
                                    key={item._id}
                                >
                                    <h3>{item.reason}</h3>

                                    <p>{item.description}</p>

                                    <p>
                                        Status: {item.status}
                                    </p>

                                    <div className="admin-actions">

                                        <button
                                            onClick={() =>
                                                updateReport(
                                                    item._id,
                                                    'reviewed'
                                                )
                                            }
                                        >
                                            Mark Reviewed
                                        </button>

                                        <button
                                            onClick={() =>
                                                updateReport(
                                                    item._id,
                                                    'resolved'
                                                )
                                            }
                                        >
                                            Resolve
                                        </button>

                                        <button
                                            className="reject-button"
                                            onClick={() =>
                                                updateReport(
                                                    item._id,
                                                    'dismissed'
                                                )
                                            }
                                        >
                                            Dismiss
                                        </button>

                                    </div>
                                </article>
                            ))
                        )}

                    </section>
                )}

                {/* User Management */}

                {activeTab === 'users' && (
                    <section className="admin-section">

                        <h2>User Management</h2>

                        {users.length === 0 ? (
                            <p>No users available.</p>
                        ) : (
                            users.map((item) => (
                                <article
                                    className="admin-item"
                                    key={item._id}
                                >
                                    <h3>{item.name}</h3>

                                    <p>{item.email}</p>

                                    <p>
                                        Role: {item.role}
                                    </p>

                                    <p>
                                        Status: {
                                            item.isActive
                                                ? 'Active'
                                                : 'Inactive'
                                        }
                                    </p>

                                    {item.role !== 'admin' && (
                                        <button
                                            className={
                                                item.isActive
                                                    ? 'reject-button'
                                                    : ''
                                            }
                                            onClick={() =>
                                                updateUser(
                                                    item._id,
                                                    !item.isActive
                                                )
                                            }
                                        >
                                            {item.isActive
                                                ? 'Deactivate User'
                                                : 'Activate User'}
                                        </button>
                                    )}

                                </article>
                            ))
                        )}

                    </section>
                )}

            </main>
        </div>
    );
}

export default AdminPanel;
