import { useEffect, useState } from 'react';
import API_BASE_URL from '../api';
import './ParentProfile.css';

function ParentProfile({ onNavigate, user }) {
    const [profile, setProfile] = useState({
        name: '',
        email: '',
        city: '',
        state: ''
    });

    const [children, setChildren] = useState([]);

    const [childForm, setChildForm] = useState({
        displayName: '',
        ageGroup: '',
        interests: ''
    });

    const [editingChildId, setEditingChildId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [childSaving, setChildSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [childError, setChildError] = useState('');
    const [childSuccess, setChildSuccess] = useState('');

    const getToken = () => localStorage.getItem('childrenArtToken');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = getToken();

                const [profileResponse, childrenResponse] = await Promise.all([
                    fetch(`${API_BASE_URL}/profile/me`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }),
                    fetch(`${API_BASE_URL}/children/my-profiles`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    })
                ]);

                const profileData = await profileResponse.json();
                const childrenData = await childrenResponse.json();

                if (!profileResponse.ok || !profileData.success) {
                    throw new Error(
                        profileData.message || 'Unable to load profile.'
                    );
                }

                if (!childrenResponse.ok || !childrenData.success) {
                    throw new Error(
                        childrenData.message || 'Unable to load child profiles.'
                    );
                }

                const parent = profileData.profile;

                setProfile({
                    name: parent.name || '',
                    email: parent.email || '',
                    city: parent.city || '',
                    state: parent.state || ''
                });

                setChildren(childrenData.childProfiles || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (API_BASE_URL) {
            fetchData();
        } else {
            setError('API configuration is missing.');
            setLoading(false);
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setProfile((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        try {
            setSaving(true);

            const token = getToken();

            const response = await fetch(
                `${API_BASE_URL}/profile/me`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: profile.name,
                        city: profile.city,
                        state: profile.state
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to update profile.'
                );
            }

            const updatedProfile = data.profile;

            setProfile((previous) => ({
                ...previous,
                name: updatedProfile?.name || previous.name,
                city: updatedProfile?.city || '',
                state: updatedProfile?.state || ''
            }));

            if (user) {
                const savedUser = JSON.parse(
                    localStorage.getItem('childrenArtUser') || '{}'
                );

                localStorage.setItem(
                    'childrenArtUser',
                    JSON.stringify({
                        ...savedUser,
                        name: updatedProfile?.name || profile.name
                    })
                );
            }

            setSuccess('Your profile has been updated successfully!');

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleChildChange = (e) => {
        const { name, value } = e.target;

        setChildForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetChildForm = () => {
        setChildForm({
            displayName: '',
            ageGroup: '',
            interests: ''
        });

        setEditingChildId(null);
    };

    const handleChildSubmit = async (e) => {
        e.preventDefault();

        setChildError('');
        setChildSuccess('');

        try {
            setChildSaving(true);

            const token = getToken();

            const payload = {
                displayName: childForm.displayName.trim(),
                ageGroup: childForm.ageGroup.trim(),
                interests: childForm.interests
                    .split(',')
                    .map((interest) => interest.trim())
                    .filter(Boolean)
            };

            const isEditing = Boolean(editingChildId);

            const url = isEditing
                ? `${API_BASE_URL}/children/${editingChildId}`
                : `${API_BASE_URL}/children`;

            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to save child profile.'
                );
            }

            if (isEditing) {
                setChildren((previous) =>
                    previous.map((child) =>
                        child._id === editingChildId
                            ? data.childProfile
                            : child
                    )
                );

                setChildSuccess('Child profile updated successfully!');
            } else {
                setChildren((previous) => [
                    data.childProfile,
                    ...previous
                ]);

                setChildSuccess('Child profile created successfully!');
            }

            resetChildForm();

        } catch (err) {
            setChildError(err.message);
        } finally {
            setChildSaving(false);
        }
    };

    const handleEditChild = (child) => {
        setEditingChildId(child._id);

        setChildForm({
            displayName: child.displayName || '',
            ageGroup: child.ageGroup || '',
            interests: Array.isArray(child.interests)
                ? child.interests.join(', ')
                : ''
        });

        setChildError('');
        setChildSuccess('');
    };

    const handleDeleteChild = async (childId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this child profile?'
        );

        if (!confirmed) return;

        setChildError('');
        setChildSuccess('');

        try {
            const token = getToken();

            const response = await fetch(
                `${API_BASE_URL}/children/${childId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to delete child profile.'
                );
            }

            setChildren((previous) =>
                previous.filter((child) => child._id !== childId)
            );

            if (editingChildId === childId) {
                resetChildForm();
            }

            setChildSuccess('Child profile deleted successfully!');

        } catch (err) {
            setChildError(err.message);
        }
    };

    if (loading) {
        return (
            <div className="profile-loading">
                Loading your profile...
            </div>
        );
    }

    return (
        <div className="parent-profile-page">

            <header className="parent-profile-header">
                <div>
                    <h1>👤 Parent Profile</h1>
                    <p>Manage your account and child profiles.</p>
                </div>

                <button onClick={() => onNavigate('dashboard')}>
                    ← Dashboard
                </button>
            </header>

            <main className="parent-profile-main">

                <section className="profile-banner">
                    <div className="profile-avatar">👨‍👩‍👧</div>

                    <h2>Welcome, {profile.name}!</h2>

                    <p>
                        Your profile helps us create a safe and
                        supportive creative community.
                    </p>
                </section>

                <section className="profile-form-card">

                    <h2>Account Information</h2>

                    <form onSubmit={handleSubmit}>

                        <div className="profile-field">
                            <label htmlFor="name">
                                Parent Name *
                            </label>

                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={profile.name}
                                onChange={handleChange}
                                maxLength="80"
                                required
                            />
                        </div>

                        <div className="profile-field">
                            <label htmlFor="email">
                                Email Address
                            </label>

                            <input
                                type="email"
                                id="email"
                                value={profile.email}
                                disabled
                            />

                            <small>
                                Email address cannot be changed here.
                            </small>
                        </div>

                        <div className="profile-field">
                            <label htmlFor="city">City</label>

                            <input
                                type="text"
                                id="city"
                                name="city"
                                placeholder="Enter your city"
                                value={profile.city}
                                onChange={handleChange}
                                maxLength="80"
                            />
                        </div>

                        <div className="profile-field">
                            <label htmlFor="state">State</label>

                            <input
                                type="text"
                                id="state"
                                name="state"
                                placeholder="Enter your state"
                                value={profile.state}
                                onChange={handleChange}
                                maxLength="80"
                            />
                        </div>

                        {error && (
                            <div className="profile-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="profile-success">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={saving}
                            className="profile-save-button"
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>

                    </form>

                </section>

                <section className="child-management-section">

                    <div className="child-section-heading">
                        <h2>👧 Child Profiles</h2>

                        <p>
                            Manage profiles for the young creators
                            in your family.
                        </p>
                    </div>

                    <div className="child-form-card">

                        <h3>
                            {editingChildId
                                ? 'Edit Child Profile'
                                : 'Add a Child Profile'}
                        </h3>

                        <form onSubmit={handleChildSubmit}>

                            <div className="profile-field">
                                <label htmlFor="displayName">
                                    Display Name *
                                </label>

                                <input
                                    type="text"
                                    id="displayName"
                                    name="displayName"
                                    placeholder="Enter a nickname or display name"
                                    value={childForm.displayName}
                                    onChange={handleChildChange}
                                    maxLength="50"
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="ageGroup">
                                    Age Group *
                                </label>

                                <input
                                    type="text"
                                    id="ageGroup"
                                    name="ageGroup"
                                    placeholder="Enter age group, e.g. 6-8 years"
                                    value={childForm.ageGroup}
                                    onChange={handleChildChange}
                                    maxLength="30"
                                    required
                                />
                            </div>

                            <div className="profile-field">
                                <label htmlFor="interests">
                                    Creative Interests
                                </label>

                                <input
                                    type="text"
                                    id="interests"
                                    name="interests"
                                    placeholder="Drawing, Painting, Craft"
                                    value={childForm.interests}
                                    onChange={handleChildChange}
                                />

                                <small>
                                    Separate multiple interests with commas.
                                </small>
                            </div>

                            {childError && (
                                <div className="profile-error">
                                    {childError}
                                </div>
                            )}

                            {childSuccess && (
                                <div className="profile-success">
                                    {childSuccess}
                                </div>
                            )}

                            <div className="child-form-actions">

                                <button
                                    type="submit"
                                    disabled={childSaving}
                                    className="profile-save-button"
                                >
                                    {childSaving
                                        ? 'Saving...'
                                        : editingChildId
                                            ? 'Update Child Profile'
                                            : 'Add Child Profile'}
                                </button>

                                {editingChildId && (
                                    <button
                                        type="button"
                                        onClick={resetChildForm}
                                        className="child-cancel-button"
                                    >
                                        Cancel
                                    </button>
                                )}

                            </div>

                        </form>

                    </div>

                    <div className="child-list">

                        <h3>Your Child Profiles</h3>

                        {children.length > 0 ? (

                            <div className="child-profile-grid">

                                {children.map((child) => (
                                    <article
                                        className="child-profile-card"
                                        key={child._id}
                                    >
                                        <div className="child-profile-icon">
                                            🎨
                                        </div>

                                        <h4>{child.displayName}</h4>

                                        <p>
                                            Age Group: {child.ageGroup}
                                        </p>

                                        <p>
                                            Interests:{' '}
                                            {child.interests?.length > 0
                                                ? child.interests.join(', ')
                                                : 'Not added'}
                                        </p>

                                        <div className="child-card-actions">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleEditChild(child)
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteChild(child._id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </article>
                                ))}

                            </div>

                        ) : (
                            <div className="child-empty-state">
                                <span>🖍️</span>
                                <p>
                                    No child profiles added yet.
                                    Add a profile to start sharing artwork.
                                </p>
                            </div>
                        )}

                    </div>

                </section>

                <div className="profile-privacy">
                    🔒 Your account is parent-managed. Use a nickname
                    instead of a child's full name. Avoid sharing exact
                    addresses, dates of birth or private information.
                </div>

            </main>
        </div>
    );
}

export default ParentProfile;