const { MongoClient } = require('mongodb');

const lessons = [
    { topic: 'Art', location: 'Hendon', price: 25, space: 5, image: 'art.png' },
    { topic: 'Chess', location: 'Colindale', price: 20, space: 5, image: 'chess.png' },
    { topic: 'Coding', location: 'Brent Cross', price: 30, space: 5, image: 'coding.png' },
    { topic: 'Computer Science', location: 'Golders Green', price: 30, space: 5, image: 'computerscience.png' },
    { topic: 'Drama', location: 'Hendon', price: 25, space: 5, image: 'drama.png' },
    { topic: 'English', location: 'Colindale', price: 20, space: 5, image: 'english.png' },
    { topic: 'Football', location: 'Brent Cross', price: 25, space: 5, image: 'football.png' },
    { topic: 'Maths', location: 'Golders Green', price: 20, space: 5, image: 'maths.png' },
    { topic: 'Music', location: 'Hendon', price: 25, space: 5, image: 'music.png' },
    { topic: 'Science', location: 'Colindale', price: 25, space: 5, image: 'science.png' },
    { topic: 'Spanish', location: 'Brent Cross', price: 20, space: 5, image: 'spanish.png' },
    { topic: 'Swimming', location: 'Golders Green', price: 30, space: 5, image: 'swimming.png' }
];

async function seedLessons() {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is required to seed lessons');
    }

    const client = new MongoClient(process.env.MONGODB_URI);

    try {
        await client.connect();
        const collection = client.db('afterschool').collection('lessons');
        const existingCount = await collection.countDocuments();

        if (existingCount > 0) {
            throw new Error(`The lessons collection already contains ${existingCount} documents; no lessons were added`);
        }

        const result = await collection.insertMany(lessons);
        console.log(`Inserted ${result.insertedCount} lessons`);
    } finally {
        await client.close();
    }
}

seedLessons().catch(error => {
    console.error('Failed to seed lessons:', error);
    process.exitCode = 1;
});
