import { GoogleGenAI } from "@google/genai";
import { GeoLocation, SearchResult, PlaceResult } from '../types';

const apiKey = process.env.API_KEY || '';

// Initialize the client
const ai = new GoogleGenAI({ apiKey });

export const findBars = async (location: GeoLocation): Promise<SearchResult> => {
  try {
    const modelId = "gemini-2.5-flash";
    
    // Strict prompt to ensure only Piña Colada serving bars are shown and JSON data is returned for the map.
    const prompt = `
      I am at latitude ${location.latitude}, longitude ${location.longitude}.
      Find bars or restaurants near me that SPECIFICALLY serve Piña Coladas. 
      
      STRICT FILTERING RULES:
      - You MUST verify that they serve a Piña Colada (e.g., mentioned in menu, reviews, or known for tropical drinks).
      - Do NOT include places if you are unsure.
      - Do NOT include generic bars unless they have a cocktail menu that likely includes it.
      
      OUTPUT FORMAT:
      Return the results as a JSON array inside a code block.
      Each object in the array must have:
      - "title": Name of the place.
      - "address": text address.
      - "latitude": number (use the googleMaps tool to find the exact coordinate).
      - "longitude": number (use the googleMaps tool to find the exact coordinate).
      - "description": A short friendly blurb about their Piña Colada or why it's a good spot.
      - "rating": string (e.g. "4.5 stars").
      - "uri": A Google Maps link (e.g. https://www.google.com/maps/search/?api=1&query=Name+Address).

      After the JSON block, you can add a very brief friendly summary.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: location.latitude,
              longitude: location.longitude,
            },
          },
        },
      },
    });

    const text = response.text || "";
    
    // Parse JSON from text
    let places: PlaceResult[] = [];
    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/```\n([\s\S]*?)\n```/) || text.match(/\[[\s\S]*\]/);

    if (jsonMatch) {
      try {
        const jsonStr = jsonMatch[1] || jsonMatch[0];
        const rawPlaces = JSON.parse(jsonStr);
        
        places = rawPlaces.map((p: any) => ({
          title: p.title,
          uri: p.uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.title + ' ' + (p.address || ''))}`,
          address: p.address,
          rating: p.rating,
          description: p.description,
          location: (p.latitude && p.longitude) ? { lat: p.latitude, lng: p.longitude } : undefined
        }));
      } catch (e) {
        console.error("Failed to parse JSON from Gemini response", e);
      }
    }

    // Fallback: If JSON parsing failed but we have grounding chunks, try to construct from chunks (though less rich)
    if (places.length === 0) {
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      chunks.forEach((chunk: any) => {
        if (chunk.maps) {
          places.push({
            title: chunk.maps.title,
            uri: chunk.maps.uri,
            address: chunk.maps.placeAnswerSources?.[0]?.snippet || 'View on map',
            description: 'Identified via Google Maps.',
          });
        }
      });
    }

    // Filter out duplicates
    const uniquePlaces = places.filter((place, index, self) =>
      index === self.findIndex((t) => (
        t.title === place.title
      ))
    );

    // Remove the JSON block from the summary text for display
    const summary = text.replace(/```json[\s\S]*?```/g, '').replace(/```[\s\S]*?```/g, '').trim();

    return {
      summary: summary || "Here are the best Piña Colada spots I found for you!",
      places: uniquePlaces,
      searchLocation: location
    };

  } catch (error) {
    console.error("Error fetching data from Gemini:", error);
    throw error;
  }
};