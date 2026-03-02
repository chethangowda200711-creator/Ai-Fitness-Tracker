// image-analysis-service.ts
// Stub service file - exports analyzeImage function
// The actual implementation is in gemini.ts

export async function analyzeImage(filepath: string): Promise<{ name: string; calories: number }> {
    // Mock implementation - returns placeholder data
    const mockResults = [
        { name: "Apple", calories: 95 },
        { name: "Banana", calories: 105 },
        { name: "Avocado Toast", calories: 250 },
        { name: "Pizza Slice", calories: 300 },
        { name: "Salad", calories: 150 },
    ];
    const result = mockResults[Math.floor(Math.random() * mockResults.length)];
    console.log(`Analyzing image: ${filepath}`);
    return result;
}
