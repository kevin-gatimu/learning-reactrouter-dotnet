import { Link } from 'react-router-dom';

export default function Home() {
    return (
        <main>
            <h1>Home</h1>
            <p>Welcome to the React Router + TanStack Query app!</p>
            <nav>
                <Link to="/about">Go to About</Link>
            </nav>
        </main>
    );
}
