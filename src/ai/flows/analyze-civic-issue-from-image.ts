'use server';

/**
 * @fileOverview Analyzes an image of a city scene to identify and describe the main civic issue.
 *
 * - analyzeCivicIssue - A function that handles the image analysis and issue description generation.
 * - AnalyzeCivicIssueInput - The input type for the analyzeCivicIssue function.
 * - AnalyzeCivicIssueOutput - The return type for the analyzeCivicIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeCivicIssueInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a city scene, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeCivicIssueInput = z.infer<typeof AnalyzeCivicIssueInputSchema>;

const AnalyzeCivicIssueOutputSchema = z.object({
  issueDescription: z
    .string()
    .describe('A short, clear sentence describing the identified civic issue.'),
});
export type AnalyzeCivicIssueOutput = z.infer<typeof AnalyzeCivicIssueOutputSchema>;

export async function analyzeCivicIssue(input: AnalyzeCivicIssueInput): Promise<AnalyzeCivicIssueOutput> {
  return analyzeCivicIssueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCivicIssuePrompt',
  input: {schema: AnalyzeCivicIssueInputSchema},
  output: {schema: AnalyzeCivicIssueOutputSchema},
  prompt: `Analyze this image of a city scene and identify the main civic issue. Examples include 'broken streetlight', 'pothole in the road', 'overflowing trash bin', or 'damaged public bench'. Describe the problem in a short, clear sentence.\n\nPhoto: {{media url=photoDataUri}}`,
});

const analyzeCivicIssueFlow = ai.defineFlow(
  {
    name: 'analyzeCivicIssueFlow',
    inputSchema: AnalyzeCivicIssueInputSchema,
    outputSchema: AnalyzeCivicIssueOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
