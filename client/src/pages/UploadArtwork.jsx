import { useEffect, useState } from 'react';
import API_BASE_URL from '../api';
import './UploadArtwork.css';

function UploadArtwork({ onNavigate }) {
    const [children, setChildren] = useState([]);
    const [loadingChildren, setLoadingChildren] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        childProfileId: '',
        title: '',
        description: '',
        category: 'Drawing',
        ageGroup: '',
        image: null
    });

    useEffect(() => {
        const fetchChildren = async () => {
            try {
                const token = localStorage.getItem('childrenArtToken');

                const response = await fetch(
                    `${API_BASE_URL}/children/my-profiles`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || 'Unable to load child profiles.'
                    );
                }

                const childList = data.childProfiles || [];
                setChildren(childList);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoadingChildren(false);
            }
        };

        if (API_BASE_URL) {
            fetchChildren();
        } else {
            setError('API configuration is missing.');
            setLoadingChildren(false);
        }
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        if (name === 'childProfileId') {
            const selectedChild = children.find(
                (child) => child._id === value
            );

            setFormData((previous) => ({
                ...previous,
                childProfileId: value,
                ageGroup: selectedChild?.ageGroup || ''
            }));
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!allowedTypes.includes(file.type)) {
            setError('Please select a JPG, PNG or WEBP image.');
            e.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError('Image size must be less than 5 MB.');
            e.target.value = '';
            return;
        }

        setError('');

        setFormData((previous) => ({
            ...previous,
            image: file
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (!formData.childProfileId) {
            setError('Please select a child profile.');
            return;
        }

        if (!formData.image) {
            setError('Please select an artwork image.');
            return;
        }

        try {
            setSubmitting(true);

            const token = localStorage.getItem('childrenArtToken');

            const uploadData = new FormData();

            uploadData.append('childProfileId', formData.childProfileId);
            uploadData.append('title', formData.title);
            uploadData.append('description', formData.description);
            uploadData.append('category', formData.category);
            uploadData.append('ageGroup', formData.ageGroup);
            uploadData.append('image', formData.image);

            const response = await fetch(
                `${API_BASE_URL}/artworks`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: uploadData
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Artwork upload failed.'
                );
            }

            setSuccess(
                'Artwork submitted successfully! It will appear in the public gallery after admin approval.'
            );

            setFormData({
                childProfileId: '',
                title: '',
                description: '',
                category: 'Drawing',
                ageGroup: '',
                image: null
            });

            const imageInput = document.getElementById('artwork-image');

            if (imageInput) {
                imageInput.value = '';
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="upload-page">

            <header className="upload-header">
                <div>
                    <h1>🖌️ Upload Artwork</h1>
                    <p>Share your child's creativity with the community.</p>
                </div>

                <button onClick={() => onNavigate('dashboard')}>
                    ← Dashboard
                </button>
            </header>

            <main className="upload-main">

                <section className="upload-banner">
                    <h2>Every Artist Deserves to Shine! ✨</h2>
                    <p>
                        Upload your child's drawing, painting or craft
                        and let their creativity inspire others.
                    </p>
                </section>

                <form
                    className="upload-form"
                    onSubmit={handleSubmit}
                >

                    <h2>Artwork Details</h2>

                    <div className="upload-field">
                        <label htmlFor="childProfileId">
                            Select Child Profile *
                        </label>

                        <select
                            id="childProfileId"
                            name="childProfileId"
                            value={formData.childProfileId}
                            onChange={handleChange}
                            required
                            disabled={loadingChildren}
                        >
                            <option value="">
                                {loadingChildren
                                    ? 'Loading profiles...'
                                    : 'Choose a child profile'}
                            </option>

                            {children.map((child) => (
                                <option
                                    key={child._id}
                                    value={child._id}
                                >
                                    {child.displayName}
                                </option>
                            ))}
                        </select>

                        {!loadingChildren && children.length === 0 && (
                            <p className="upload-hint">
                                No child profile found. Please create a
                                child profile first.
                            </p>
                        )}
                    </div>

                    <div className="upload-field">
                        <label htmlFor="title">
                            Artwork Title *
                        </label>

                        <input
                            type="text"
                            id="title"
                            name="title"
                            placeholder="Enter artwork title"
                            value={formData.title}
                            onChange={handleChange}
                            maxLength="100"
                            required
                        />
                    </div>

                    <div className="upload-field">
                        <label htmlFor="description">
                            Description *
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            placeholder="Tell us about this artwork..."
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            maxLength="1000"
                            required
                        />
                    </div>

                    <div className="upload-row">

                        <div className="upload-field">
                            <label htmlFor="category">
                                Artwork Category *
                            </label>

                            <select
                                id="category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="Drawing">Drawing</option>
                                <option value="Painting">Painting</option>
                                <option value="Craft">Craft</option>
                            </select>
                        </div>

                        <div className="upload-field">
                            <label htmlFor="ageGroup">
                                Child Age Group *
                            </label>

                            <select
                                id="ageGroup"
                                name="ageGroup"
                                value={formData.ageGroup}
                                disabled
                                required
                            >
                                <option value="">
                                    Select child profile first
                                </option>

                                <option value="Under 5 years">
                                    Under 5 years
                                </option>

                                <option value="5-7 years">
                                    5-7 years
                                </option>

                                <option value="8-10 years">
                                    8-10 years
                                </option>

                                <option value="11-13 years">
                                    11-13 years
                                </option>

                                <option value="14-17 years">
                                    14-17 years
                                </option>
                            </select>
                        </div>

                    </div>

                    <div className="upload-field">
                        <label htmlFor="artwork-image">
                            Upload Artwork Image *
                        </label>

                        <input
                            type="file"
                            id="artwork-image"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            required
                        />

                        <p className="upload-hint">
                            Accepted formats: JPG, PNG, WEBP.
                            Maximum size: 5 MB.
                        </p>

                        {formData.image && (
                            <p className="selected-file">
                                Selected: {formData.image.name}
                            </p>
                        )}
                    </div>

                    {error && (
                        <div className="upload-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="upload-success">
                            {success}
                        </div>
                    )}

                    <div className="upload-safety">
                        🔒 Parent-managed uploads only. Artwork is
                        reviewed by an admin before appearing publicly.
                    </div>

                    <button
                        type="submit"
                        className="upload-submit"
                        disabled={
                            submitting ||
                            loadingChildren ||
                            children.length === 0
                        }
                    >
                        {submitting
                            ? 'Uploading Artwork...'
                            : 'Submit Artwork'}
                    </button>

                </form>

            </main>
        </div>
    );
}

export default UploadArtwork;