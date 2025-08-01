'use server';

/**
 * @fileOverview An AI agent that matches users based on their listed skills and interests.
 *
 * - matchSkills - A function that takes a user's skills and interests and returns a list of potential matches.
 * - MatchSkillsInput - The input type for the matchSkills function.
 * - MatchSkillsOutput - The return type for the matchSkills function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MatchSkillsInputSchema = z.object({
  userSkills: z
    .array(z.string())
    .describe('A list of skills the user possesses.'),
  userInterests: z
    .array(z.string())
    .describe('A list of skills the user is interested in learning.'),
  allUserProfiles: z
    .array(z.object({
      userId: z.string(),
      skills: z.array(z.string()),
      interests: z.array(z.string()),
    }))
    .describe('A list of all user profiles on the platform.'),
});
export type MatchSkillsInput = z.infer<typeof MatchSkillsInputSchema>;

const MatchSkillsOutputSchema = z.array(z.object({
  userId: z.string().describe('The ID of the matched user.'),
  matchScore: z.number().describe('A score indicating the strength of the match.'),
  skillsOffered: z.array(z.string()).describe('Skills offered by the matched user that align with the input user interests'),
  interestsShared: z.array(z.string()).describe('Interests shared between the users'),
}));
export type MatchSkillsOutput = z.infer<typeof MatchSkillsOutputSchema>;

export async function matchSkills(input: MatchSkillsInput): Promise<MatchSkillsOutput> {
  return matchSkillsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'matchSkillsPrompt',
  input: {schema: MatchSkillsInputSchema},
  output: {schema: MatchSkillsOutputSchema},
  prompt: `You are an AI assistant designed to match users based on their skills and interests. Given a user's skills, interests, and a list of all user profiles, identify the best potential matches.

User Skills: {{userSkills}}
User Interests: {{userInterests}}

All User Profiles:
{{#each allUserProfiles}}
  - User ID: {{this.userId}}
    Skills: {{this.skills}}
    Interests: {{this.interests}}
{{/each}}

Analyze the profiles and return a list of user IDs that best match the user's interests, along with a match score (0-1) indicating the strength of the match. List skills offered by the matched user that align with the input user interests and the shared interests between the users.

Ensure the output is a JSON array of objects, each containing the userId, matchScore, skillsOffered, and interestsShared.
`, config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const matchSkillsFlow = ai.defineFlow(
  {
    name: 'matchSkillsFlow',
    inputSchema: MatchSkillsInputSchema,
    outputSchema: MatchSkillsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
