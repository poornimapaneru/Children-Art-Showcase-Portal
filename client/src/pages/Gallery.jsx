import { useEffect, useState } from 'react';
import API_BASE_URL from '../api';
import './Gallery.css';

function Gallery({ onNavigate }) {
    const [artworks, setArtworks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const categories = ['All', 'Drawing', 'Painting', 'Craft'];

    useEffect(() => {
        const fetchArtworks = async () => {
            if (!API_BASE_URL) {
                setError('Gallery API is not configured yet.');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError('');

                const response = await fetch(
                    `${API_BASE_URL}/artworks/gallery`
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || 'Unable to load artworks.'
                    );
                }

                setArtworks(data.artworks || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchArtworks();
    }, []);

    const filteredArtworks = artworks.filter((artwork) => {
        const matchesCategory =
            selectedCategory === 'All' ||
            artwork.category === selectedCategory;

        const matchesSearch =
            artwork.title?.toLowerCase().includes(search.toLowerCase()) ||
            artwork.description?.toLowerCase().includes(search.toLowerCase());

        return matchesCategory && matchesSearch;
    });

    return (
        <div className="gallery-page">

            <header className="gallery-header">
                <div>
                    <h1>🎨 Artwork Gallery</h1>
                    <p>Explore and celebrate young creators!</p>
                </div>

                <button onClick={() => onNavigate('dashboard')}>
                    ← Dashboard
                </button>
            </header>

            <main className="gallery-main">

                <section className="gallery-banner">
                    <h2>Every Little Artwork Tells a Story 🌈</h2>

                    <p>
                        Discover drawings, paintings and crafts
                        created by our young artists.
                    </p>
                </section>

                <section className="gallery-filters">

                    <input
                        type="search"
                        placeholder="Search artworks..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <div className="category-filters">
                        {categories.map((category) => (
                            <button
                                key={category}
                                className={
                                    selectedCategory === category
                                        ? 'selected'
                                        : ''
                                }
                                onClick={() => setSelectedCategory(category)}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                </section>

                {loading ? (
                    <p className="gallery-message">
                        Loading artworks...
                    </p>
                ) : error ? (
                    <p className="gallery-error">{error}</p>
                ) : filteredArtworks.length > 0 ? (

                    <section className="artwork-grid">

                        {filteredArtworks.map((artwork) => (
                            <article
                                className="artwork-card"
                                key={artwork._id}
                            >
                                <div className="artwork-image">
                                    <img
                                        src={artwork.image?.url}
                                        alt={artwork.title}
                                        loading="lazy"
                                    />
                                </div>

                                <div className="artwork-info">

                                    <span className="artwork-category">
                                        {artwork.category}
                                    </span>

                                    <h3>{artwork.title}</h3>

                                    <p>{artwork.description}</p>

                                    <div className="artwork-meta">
                                        <span>
                                            🎨 {artwork.childProfile?.displayName || 'Young Artist'}
                                        </span>

                                        <span>
                                            {artwork.ageGroup}
                                        </span>
                                    </div>

                                    <div className="artwork-likes">
                                        ❤️ {artwork.likes?.length || 0} Likes
                                    </div>

                                    <button
                                        className="view-artwork-button"
                                        onClick={() =>
                                            onNavigate(
                                                'artwork-details',
                                                artwork._id
                                            )
                                        }
                                    >
                                        View Details →
                                    </button>

                                </div>
                            </article>
                        ))}

                    </section>

                ) : (
                    <div className="gallery-empty">
                        <span>🖼️</span>
                        <h3>No Artworks Found</h3>
                        <p>
                            No approved artworks match your search.
                            Please try another category or search term.
                        </p>
                    </div>
                )}

            </main>
        </div>
    );
}

export default Gallery;