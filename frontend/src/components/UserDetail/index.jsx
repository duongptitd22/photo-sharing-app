import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import {Link} from "react-router-dom";

export default function UserDetail() {
    const {id} = useParams();
    const [user, setUser] = useState(null);
    const [error, setError] = useState(null);
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const data = await fetchModel(`/user/${id}`);
                setUser(data);
            } catch (error) {
                console.error("Error loading user:", error);
                setError(error.message);
            }
        };
        if (id) fetchUser();
    }, [id]);
    if (!user) {
        return (<div>User not found</div>);
    }

    return (
        <div>
            <h2>{user.first_name} {user.last_name}</h2>
            <p><strong>Location:</strong> {user.location}</p>
            <p><strong>Occupation:</strong> {user.occupation}</p>
            <p><strong>Description:</strong> {user.description}</p>

            <div>
                <Link to={`/photo/${id}`}>View Photos</Link>
            </div>
        </div>
    );
}