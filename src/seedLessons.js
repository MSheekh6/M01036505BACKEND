const lessons = [
  { topic: 'Mathematics', location: 'Hendon', price: 18, space: 5 },
  { topic: 'Science', location: 'Colindale', price: 20, space: 5 },
  { topic: 'English', location: 'Brent Cross', price: 16, space: 5 },
  { topic: 'Coding', location: 'Golders Green', price: 24, space: 5 },
  { topic: 'Art', location: 'Mill Hill', price: 17, space: 5 },
  { topic: 'Music', location: 'Edgware', price: 22, space: 5 },
  { topic: 'Drama', location: 'Finchley', price: 19, space: 5 },
  { topic: 'French', location: 'Burnt Oak', price: 18, space: 5 },
  { topic: 'Chess', location: 'Wembley', price: 15, space: 5 },
  { topic: 'Robotics', location: 'Kingsbury', price: 25, space: 5 }
];

async function seedLessons(database) {
  const collection = database.collection('lesson');
  const existingLesson = await collection.findOne({}, { projection: { _id: 1 } });

  if (existingLesson) {
    return { insertedCount: 0, skipped: true };
  }

  const result = await collection.insertMany(lessons);
  return { insertedCount: result.insertedCount, skipped: false };
}

module.exports = { lessons, seedLessons };
