import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ReviewsPage() {
    const { user, loading, logout } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [search, setSearch] = useState('');
    const [suggestions, setSuggestions] = useState([]);


    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestionsLoading, setSuggestionsLoading] =useState(false);
    //const loading suggestions


    const [form, setForm] = useState({
        title: '',
        body: '',
        rating: '5',
        image: null,
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function loadReviews(searchText = search) {
        const response = await window.axios.get('/api/reviews', {
            params: searchText ? { search: searchText } : {},
        });

        setReviews(response.data.data || []);
    }

    useEffect(() => {
        loadReviews().catch(() => setError('Could not load reviews.'));
    }, []);

    function updateField(event) {
        const { name, value, files } = event.target;

        setForm((current) => ({
            ...current,
            [name]: files ? files[0] : value,
        }));
    }

    async function handleSearch(event) {
        event.preventDefault();
        setError('');
        await loadReviews(search);
    }

    async function loadSuggestions(searchText){
        
        setSuggestionsLoading(true);
        try{
        const response = await window.axios.get('/api/review-titles', {
            params: searchText ? { search: searchText } : {},
        });
        setSuggestions(response.data.data || []);
        }
        catch{setSuggestions([]);}
        finally{setSuggestionsLoading(false);}

    }

    

    async function handleSearchChange(event){
        const value = event.target.value;

        setSearch(value);

        if(value.trim().length<2){
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        setShowSuggestions(true);
        loadSuggestions(value);
    
    }

    async function handleSuggestionClick(suggestion){
        setSearch(suggestion);
        setShowSuggestions(false);
        setSuggestions([]);
        await loadReviews(suggestion);
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setSubmitting(true);

        const data = new FormData();
        data.append('title', form.title);
        data.append('body', form.body);
        data.append('rating', form.rating);

        if (form.image) {
            data.append('image', form.image);
        }

        try {
            const response = await window.axios.post('/api/reviews', data);
            const review = response.data.data || response.data;
            setReviews((current) => [review, ...current]);
            setForm({ title: '', body: '', rating: '5', image: null });
            event.target.reset();
        } catch (requestError) {
            const errors = requestError.response?.data?.errors;
            const firstError = errors ? Object.values(errors).flat()[0] : null;
            setError(firstError || 'Could not save review.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <main className="mx-auto max-w-3xl space-y-6 p-6">
            <header className="flex items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Reviews</h1>
                    <p className="text-sm text-gray-600">
                        {user ? `Logged in as ${user.username}` : 'Viewing as guest'}
                    </p>
                </div>

                {user ? (
                    <button className="rounded border px-3 py-2" type="button" onClick={logout}>
                        Logout
                    </button>
                ) : (
                    <Link className="rounded bg-black px-3 py-2 text-white" to="/">
                        Login
                    </Link>
                )}
            </header>

            <form className="flex gap-2" onSubmit={handleSearch}>
                <div className='relative flex-1'>
                    <input
                    className="w-full rounded border px-3 py-2"
                    placeholder="Search reviews"
                    value={search}
                    
                    onChange ={handleSearchChange}
                    
                />
                {showSuggestions && suggestions.length > 0 &&(
                    <div className="absolute left-0 right-0 top-full z-10 mt-1 rounder border bg-white shadow">
                        {suggestions.map((suggestion) => (
                            <button 
                                key={suggestion}
                                type="button"
                                className="block w-full px-3 py-2 text-left hover:bg-gray-100"
                                onClick = {() => handleSuggestionClick(suggestion)}                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                )}
                </div>
                
                <button className="rounded bg-gray-900 px-4 py-2 text-white">Search</button>
            </form>

            {user && (
                <form className="space-y-4 rounded border p-4" onSubmit={handleSubmit}>
                    <h2 className="text-lg font-semibold">Post a review</h2>

                    <input
                        className="w-full rounded border px-3 py-2"
                        name="title"
                        placeholder="Product title"
                        value={form.title}
                        onChange={updateField}
                        required
                    />

                    <textarea
                        className="min-h-28 w-full rounded border px-3 py-2"
                        name="body"
                        placeholder="Write your review"
                        value={form.body}
                        onChange={updateField}
                        required
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block">
                            <span className="text-sm font-medium">Rating</span>
                            <input
                                className="mt-1 w-full rounded border px-3 py-2"
                                max="5"
                                min="1"
                                name="rating"
                                step="0.5"
                                type="number"
                                value={form.rating}
                                onChange={updateField}
                                required
                            />
                        </label>

                        <label className="block">
                            <span className="text-sm font-medium">Image</span>
                            <input
                                className="mt-1 w-full rounded border px-3 py-2"
                                name="image"
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={updateField}
                            />
                        </label>
                    </div>

                    <button className="rounded bg-black px-4 py-2 text-white" disabled={submitting}>
                        {submitting ? 'Posting...' : 'Post review'}
                    </button>
                </form>
            )}

            {!loading && !user && (
                <p className="rounded border border-dashed p-4 text-sm text-gray-600">
                    Guests can read reviews. Log in to post one.
                </p>
            )}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <section className="space-y-4">
                {reviews.map((review) => (
                    <article className="rounded border p-4" key={review.id}>
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h2 className="font-semibold">{review.title}</h2>
                                <p className="text-sm text-gray-600">
                                    By {review.author?.username || 'Unknown user'}
                                </p>
                            </div>
                            <span className="rounded bg-gray-100 px-2 py-1 text-sm">{review.rating}/5</span>
                        </div>

                        <p className="mt-3 whitespace-pre-wrap">{review.body}</p>

                        {review.image_url && (
                            <img
                                className="mt-4 max-h-72 rounded object-cover"
                                src={review.image_url}
                                alt={review.title}
                            />
                        )}
                    </article>
                ))}

                {reviews.length === 0 && <p className="text-gray-600">No reviews yet.</p>}
            </section>
        </main>
    );
}
