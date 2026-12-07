import { useState } from "react";
import { Card, Button, Table } from "react-bootstrap";

export default function FeaturedItem(props) {
    const [showNutrition, setShowNutrition] = useState(false);
    return <Card style={{ maxWidth: "32rem", margin: "1.5rem auto", textAlign: "left" }}>
        <Card.Img variant="top" src={props.img} alt={props.name}
            style={{ maxHeight: "20rem", objectFit: "contain", padding: "1rem" }}/>
        <Card.Body>
            <Card.Title as="h3">{props.name}</Card.Title>
            <Card.Subtitle className="mb-3 text-muted">${props.price.toFixed(2)}</Card.Subtitle>
            <Card.Text>{props.description}</Card.Text>
            <Button variant="primary" aria-expanded={showNutrition}
                aria-controls="nutrition-facts" onClick={() => setShowNutrition(value => !value)}>
                {showNutrition ? "Hide Nutrition Facts" : "Show Nutrition Facts"}
            </Button>
            {showNutrition && <Table id="nutrition-facts" striped bordered responsive className="mt-3 mb-0">
                <thead><tr>
                    <th scope="col">Calories</th><th scope="col">Fat</th>
                    <th scope="col">Carbohydrates</th><th scope="col">Protein</th>
                </tr></thead>
                <tbody><tr>
                    <td>{props.nutrition.calories}</td>
                    <td>{props.nutrition.fat ?? "0g"}</td>
                    <td>{props.nutrition.carbohydrates ?? "0g"}</td>
                    <td>{props.nutrition.protein ?? "0g"}</td>
                </tr></tbody>
            </Table>}
        </Card.Body>
    </Card>;
}
