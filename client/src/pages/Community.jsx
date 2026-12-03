import { useEffect, useState } from 'react';
import API_BASE_URL from '../api';
import './Community.css';

function Community({ onNavigate }) {
    const [discussions, setDiscussions] = useState([]);
    const [commentsByDiscussion, setCommentsByDiscussion] = useState({});
    const [commentInputs, setCommentInputs] = useState({});
    const [commentLoading, setCommentLoading] = useState({});
    const [commentMessages, setCommentMessages] = useState({});

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        topic: 'Art Ideas'
    });

    const topics = [
        'Art Ideas',
        'Creative Activities',
        'Parenting Tips',
        'Learning Resources',
        'General Discussion'
    ];

    const fetchComments = async (discussionId) => {
        try {
            const response = await fetch(
                `${API_BASE_URL}/comments?targetType=Discussion&targetId=${discussionId}`
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to load comments.'
                );
            }

            setCommentsByDiscussion((previous) => ({
                ...previous,
                [discussionId]: data.comments || []
            }));

        } catch (err) {
            setCommentMessages((previous) => ({
                ...previous,
                [discussionId]: {
                    type: 'error',
                    text: err.message
                }
            }));
        }
    };

    const fetchDiscussions = async () => {
        if (!API_BASE_URL) {
            setError('API configuration is missing.');
            setLoading(false);
            return;
        }

        try {
            setError('');

            const response = await fetch(
                `${API_BASE_URL}/discussions`
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to load discussions.'
                );
            }

            const discussionList = data.discussions || [];

            setDiscussions(discussionList);

            await Promise.all(
                discussionList.map((discussion) =>
                    fetchComments(discussion._id)
                )
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDiscussions();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        try {
            setSubmitting(true);

            const token = localStorage.getItem('childrenArtToken');

            if (!token) {
                throw new Error('Please log in to submit a discussion.');
            }

            const response = await fetch(
                `${API_BASE_URL}/discussions`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to submit discussion.'
                );
            }

            setSuccess(
                'Your discussion has been submitted! It will appear in the community after admin approval.'
            );

            setFormData({
                title: '',
                content: '',
                topic: 'Art Ideas'
            });

            await fetchDiscussions();

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleCommentChange = (discussionId, value) => {
        setCommentInputs((previous) => ({
            ...previous,
            [discussionId]: value
        }));
    };

    const handleCommentSubmit = async (e, discussionId) => {
        e.preventDefault();

        const content = (commentInputs[discussionId] || '').trim();

        if (!content) {
            setCommentMessages((previous) => ({
                ...previous,
                [discussionId]: {
                    type: 'error',
                    text: 'Please enter a comment.'
                }
            }));
            return;
        }

        try {
            setCommentLoading((previous) => ({
                ...previous,
                [discussionId]: true
            }));

            setCommentMessages((previous) => ({
                ...previous,
                [discussionId]: null
            }));

            const token = localStorage.getItem('childrenArtToken');

            if (!token) {
                throw new Error('Please log in to post a comment.');
            }

            const response = await fetch(
                `${API_BASE_URL}/comments`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        targetType: 'Discussion',
                        targetId: discussionId,
                        content
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to submit comment.'
                );
            }

            setCommentInputs((previous) => ({
                ...previous,
                [discussionId]: ''
            }));

            setCommentMessages((previous) => ({
                ...previous,
                [discussionId]: {
                    type: 'success',
                    text: 'Comment submitted! It will appear after admin approval.'
                }
            }));

        } catch (err) {
            setCommentMessages((previous) => ({
                ...previous,
                [discussionId]: {
                    type: 'error',
                    text: err.message
                }
            }));
        } finally {
            setCommentLoading((previous) => ({
                ...previous,
                [discussionId]: false
            }));
        }
    };

    return (
        <div className="community-page">

            <header className="community-header">
                <div>
                    <h1>💬 Parent Community</h1>
                    <p>Connect, share ideas and inspire creativity.</p>
                </div>

                <button onClick={() => onNavigate('dashboard')}>
                    ← Dashboard
                </button>
            </header>

            <main className="community-main">

                <section className="community-banner">
                    <h2>Growing Creativity Together 🌱</h2>

                    <p>
                        A welcoming space where parents can exchange
                        creative ideas, activities and experiences.
                    </p>
                </section>

                <section className="discussion-form-section">

                    <h2>Start a Discussion ✨</h2>

                    <p>
                        Share something helpful with other parents.
                    </p>

                    <form
                        className="discussion-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="community-field">
                            <label htmlFor="topic">
                                Discussion Topic *
                            </label>

                            <select
                                id="topic"
                                name="topic"
                                value={formData.topic}
                                onChange={handleChange}
                                required
                            >
                                {topics.map((topic) => (
                                    <option key={topic} value={topic}>
                                        {topic}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="community-field">
                            <label htmlFor="title">
                                Discussion Title *
                            </label>

                            <input
                                type="text"
                                id="title"
                                name="title"
                                placeholder="Enter a discussion title"
                                value={formData.title}
                                onChange={handleChange}
                                maxLength="150"
                                required
                            />
                        </div>

                        <div className="community-field">
                            <label htmlFor="content">
                                Your Message *
                            </label>

                            <textarea
                                id="content"
                                name="content"
                                placeholder="Share your ideas or experience..."
                                value={formData.content}
                                onChange={handleChange}
                                rows="5"
                                maxLength="3000"
                                required
                            />
                        </div>

                        {error && (
                            <div className="community-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="community-success">
                                {success}
                            </div>
                        )}

                        <div className="community-safety">
                            🔒 Please do not share children's private
                            information, exact addresses or contact details.
                            All discussions are reviewed before public display.
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Submitting...'
                                : 'Submit Discussion'}
                        </button>

                    </form>

                </section>

                <section className="discussions-section">

                    <div className="discussions-heading">
                        <h2>Community Discussions</h2>
                        <p>Explore conversations shared by parents.</p>
                    </div>

                    {loading ? (
                        <p className="community-message">
                            Loading discussions...
                        </p>
                    ) : discussions.length > 0 ? (

                        <div className="discussion-list">

                            {discussions.map((discussion) => {
                                const discussionComments =
                                    commentsByDiscussion[discussion._id] || [];

                                const commentMessage =
                                    commentMessages[discussion._id];

                                return (
                                    <article
                                        className="discussion-card"
                                        key={discussion._id}
                                    >
                                        <span className="discussion-topic">
                                            {discussion.topic}
                                        </span>

                                        <h3>{discussion.title}</h3>

                                        <p>{discussion.content}</p>

                                        <div className="discussion-meta">
                                            <span>
                                                👤 {discussion.parent?.name || 'Parent'}
                                            </span>

                                            <span>
                                                {discussion.createdAt
                                                    ? new Date(
                                                        discussion.createdAt
                                                    ).toLocaleDateString()
                                                    : ''}
                                            </span>
                                        </div>

                                        <div className="discussion-comments-section">

                                            <h4>
                                                💬 Comments ({discussionComments.length})
                                            </h4>

                                            {discussionComments.length > 0 ? (
                                                <div className="discussion-comments-list">
                                                    {discussionComments.map((comment) => (
                                                        <div
                                                            className="discussion-comment"
                                                            key={comment._id}
                                                        >
                                                            <strong>
                                                                {comment.parent?.name || 'Parent'}
                                                            </strong>

                                                            <p>{comment.content}</p>

                                                            <span>
                                                                {comment.createdAt
                                                                    ? new Date(
                                                                        comment.createdAt
                                                                    ).toLocaleDateString()
                                                                    : ''}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="no-discussion-comments">
                                                    No approved comments yet. Be the first to comment!
                                                </p>
                                            )}

                                            <form
                                                className="discussion-comment-form"
                                                onSubmit={(e) =>
                                                    handleCommentSubmit(
                                                        e,
                                                        discussion._id
                                                    )
                                                }
                                            >
                                                <textarea
                                                    placeholder="Write a helpful comment..."
                                                    value={
                                                        commentInputs[discussion._id] || ''
                                                    }
                                                    onChange={(e) =>
                                                        handleCommentChange(
                                                            discussion._id,
                                                            e.target.value
                                                        )
                                                    }
                                                    rows="2"
                                                    maxLength="1000"
                                                    required
                                                />

                                                <button
                                                    type="submit"
                                                    disabled={
                                                        commentLoading[discussion._id]
                                                    }
                                                >
                                                    {commentLoading[discussion._id]
                                                        ? 'Submitting...'
                                                        : 'Post Comment'}
                                                </button>
                                            </form>

                                            {commentMessage && (
                                                <div
                                                    className={
                                                        commentMessage.type === 'success'
                                                            ? 'community-success'
                                                            : 'community-error'
                                                    }
                                                >
                                                    {commentMessage.text}
                                                </div>
                                            )}

                                            <p className="discussion-comment-safety">
                                                Comments are visible to everyone only after admin approval.
                                            </p>

                                        </div>
                                    </article>
                                );
                            })}

                        </div>

                    ) : (
                        <div className="community-empty">
                            <span>💭</span>
                            <h3>No Discussions Yet</h3>
                            <p>
                                Be the first to start a meaningful
                                conversation with other parents!
                            </p>
                        </div>
                    )}

                </section>

            </main>
        </div>
    );
}

export default Community;