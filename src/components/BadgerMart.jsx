import { useState, useEffect } from "react";
import FeaturedItem from "./FeaturedItem";

export default function BadgerMart() {

    const [feature, setFeature] = useState();
    const [error, setError] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        fetch("https://cs571api.cs.wisc.edu/rest/s26/hw3/featured-item", {
            headers: {"X-CS571-ID": window.CS571.getBadgerId()},
            signal: controller.signal
        })
            .then(response => {
                if (!response.ok) throw new Error(`Featured item request failed: ${response.status}`);
                return response.json();
            })
            .then(data => {
                console.log(data);
                setFeature(data);
            })
            .catch(reason => {
                if (reason.name !== "AbortError") setError(true);
            });
        return () => controller.abort();
    }, []);

    return <div>
        <h1>Welcome to BadgerMart!</h1>
        <div style={{maxWidth: "40rem", margin: "auto", textWrap: "pretty"}}>
            <p>BadgerMart, located at the heart of the UW-Madison campus, is the go-to grocery store for students, faculty, and staff. Offering a wide range of products, including fresh produce, dairy, bakery items, meat, seafood, and pantry essentials, BadgerMart ensures that the university community has access to everything they need. With exclusive student discounts, convenient online ordering, and meal kits designed for busy schedules, shopping at BadgerMart is both affordable and effortless.</p>
        </div>
        <h2>Today's Special</h2>
        {error ? <p role="alert">Unable to load today's feature. Please try again.</p>
            : feature ? <FeaturedItem {...feature}/> : <p>Today's feature is still loading...</p>}
    </div>
}