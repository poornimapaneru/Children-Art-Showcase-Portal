import { useEffect, useState } from 'react';
import API_BASE_URL from '../api';
import './ArtworkDetails.css';

function ArtworkDetails({ artworkId, onNavigate }) {
    const [artwork, setArtwork] = useState(null);
    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState('');

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [reporting, setReporting] = useState(false);

    const [showReportForm, setShowReportForm] = useState(false);

    const [reportForm, setReportForm] = useState({
        reason: '',
        description: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchArtworkDetails = async () => {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/artworks/gallery`
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || 'Unable to load artwork.'
                    );
                }

                const selectedArtwork = (data.artworks || []).find(
                    (item) => item._id === artworkId
                );

                if (!selectedArtwork) {
                    throw new Error('Artwork not found.');
                }

                setArtwork(selectedArtwork);

                const commentResponse = await fetch(
                    `${API_BASE_URL}/comments?targetType=Artwork&targetId=${artworkId}`
                );

                const commentData = await commentResponse.json();

                if (commentResponse.ok && commentData.success) {
                    setComments(commentData.comments || []);
                }

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        if (API_BASE_URL && artworkId) {
            fetchArtworkDetails();
        } else {
            setError('Artwork information is unavailable.');
            setLoading(false);
        }
    }, [artworkId]);

    const handleLike = async () => {
        setError('');
        setSuccess('');

        try {
            const token = localStorage.getItem('childrenArtToken');

            const response = await fetch(
                `${API_BASE_URL}/likes/${artworkId}`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to update like.'
                );
            }

            setArtwork((previous) => ({
                ...previous,
                likes: data.liked
                    ? [...(previous.likes || []), 'current-user']
                    : (previous.likes || []).slice(0, -1)
            }));

            setSuccess(
                data.liked
                    ? 'You liked this artwork!'
                    : 'Like removed.'
            );

        } catch (err) {
            setError(err.message);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (!commentText.trim()) {
            setError('Please enter a comment.');
            return;
        }

        try {
            setSubmitting(true);

            const token = localStorage.getItem('childrenArtToken');

            const response = await fetch(
                `${API_BASE_URL}/comments`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        targetType: 'Artwork',
                        targetId: artworkId,
                        content: commentText.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to submit comment.'
                );
            }

            setCommentText('');

            setSuccess(
                'Comment submitted successfully! It will appear after admin approval.'
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleReportChange = (e) => {
        const { name, value } = e.target;

        setReportForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleReportSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (!reportForm.reason) {
            setError('Please select a report reason.');
            return;
        }

        try {
            setReporting(true);

            const token = localStorage.getItem('childrenArtToken');

            const response = await fetch(
                `${API_BASE_URL}/reports`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        contentType: 'Artwork',
                        contentId: artworkId,
                        reason: reportForm.reason,
                        description: reportForm.description.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to submit report.'
                );
            }

            setReportForm({
                reason: '',
                description: ''
            });

            setShowReportForm(false);

            setSuccess(
                'Report submitted successfully. Our admin team will review it.'
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setReporting(false);
        }
    };

    if (loading) {
        return (
            <div className="artwork-details-message">
                Loading artwork details...
            </div>
        );
    }

    if (!artwork) {
        return (
            <div className="artwork-details-message">
                <h2>Artwork Not Found</h2>
                <p>{error}</p>

                <button onClick={() => onNavigate('gallery')}>
                    Back to Gallery
                </button>
            </div>
        );
    }

    return (
        <div className="artwork-details-page">

            <header className="details-header">
                <h1>🎨 Artwork Details</h1>

                <button onClick={() => onNavigate('gallery')}>
                    ← Back to Gallery
                </button>
            </header>

            <main className="details-main">

                <section className="details-card">

                    <div className="details-image">
                        <img
                            src={artwork.image?.url}
                            alt={artwork.title}
                        />
                    </div>

                    <div className="details-information">

                        <span className="details-category">
                            {artwork.category}
                        </span>

                        <h2>{artwork.title}</h2>

                        <p className="details-description">
                            {artwork.description}
                        </p>

                        <div className="details-artist">
                            <p>
                                <strong>Young Artist:</strong>{' '}
                                {artwork.childProfile?.displayName || 'Young Artist'}
                            </p>

                            <p>
                                <strong>Age Group:</strong>{' '}
                                {artwork.ageGroup}
                            </p>
                        </div>

                        <div className="details-actions">
                            <button onClick={handleLike}>
                                ❤️ Like Artwork ({artwork.likes?.length || 0})
                            </button>

                            <button
                                type="button"
                                className="report-artwork-button"
                                onClick={() => {
                                    setShowReportForm((previous) => !previous);
                                    setError('');
                                    setSuccess('');
                                }}
                            >
                                🚩 Report Artwork
                            </button>
                        </div>

                        {showReportForm && (
                            <form
                                className="report-artwork-form"
                                onSubmit={handleReportSubmit}
                            >
                                <h3>Report This Artwork</h3>

                                <p>
                                    Tell our moderation team why this
                                    artwork should be reviewed.
                                </p>

                                <div className="report-field">
                                    <label htmlFor="reportReason">
                                        Reason for Report *
                                    </label>

                                    <select
                                        id="reportReason"
                                        name="reason"
                                        value={reportForm.reason}
                                        onChange={handleReportChange}
                                        required
                                    >
                                        <option value="">
                                            Select a reason
                                        </option>

                                        <option value="Inappropriate Content">
                                            Inappropriate Content
                                        </option>

                                        <option value="Bullying or Harassment">
                                            Bullying or Harassment
                                        </option>

                                        <option value="Privacy Concern">
                                            Privacy Concern
                                        </option>

                                        <option value="Spam">
                                            Spam
                                        </option>

                                        <option value="Other">
                                            Other
                                        </option>
                                    </select>
                                </div>

                                <div className="report-field">
                                    <label htmlFor="reportDescription">
                                        Additional Details
                                    </label>

                                    <textarea
                                        id="reportDescription"
                                        name="description"
                                        placeholder="Explain your concern (optional)..."
                                        value={reportForm.description}
                                        onChange={handleReportChange}
                                        rows="4"
                                        maxLength="1000"
                                    />
                                </div>

                                <div className="report-form-actions">

                                    <button
                                        type="submit"
                                        disabled={reporting}
                                    >
                                        {reporting
                                            ? 'Submitting...'
                                            : 'Submit Report'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowReportForm(false)}
                                    >
                                        Cancel
                                    </button>

                                </div>

                            </form>
                        )}

                        {error && (
                            <p className="details-error">{error}</p>
                        )}

                        {success && (
                            <p className="details-success">{success}</p>
                        )}

                    </div>

                </section>

                <section className="details-comments">

                    <h2>💬 Comments & Feedback</h2>

                    <form onSubmit={handleCommentSubmit}>
                        <textarea
                            placeholder="Share your appreciation or feedback..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            rows="4"
                            maxLength="1000"
                            required
                        />

                        <button
                            type="submit"
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Submitting...'
                                : 'Submit Comment'}
                        </button>
                    </form>

                    <p className="comment-safety">
                        Comments are reviewed before appearing publicly.
                        Please keep feedback kind and respectful.
                    </p>

                    <div className="approved-comments">

                        {comments.length > 0 ? (
                            comments.map((comment) => (
                                <article
                                    className="comment-card"
                                    key={comment._id}
                                >
                                    <strong>
                                        {comment.parent?.name || 'Parent'}
                                    </strong>

                                    <p>{comment.content}</p>
                                </article>
                            ))
                        ) : (
                            <p className="no-comments">
                                No approved comments yet.
                                Be the first to share appreciation!
                            </p>
                        )}

                    </div>

                </section>

            </main>
        </div>
    );
}

export default ArtworkDetails;