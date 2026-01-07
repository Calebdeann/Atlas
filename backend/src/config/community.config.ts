/**
 * Community Configuration for Smokeless
 *
 * Settings for posts, replies, and content moderation.
 */

export const COMMUNITY_CONFIG = {
  // Content limits
  post: {
    maxLength: 500,
    minLength: 1,
  },
  reply: {
    maxLength: 300,
    minLength: 1,
  },

  // Pagination
  pagination: {
    defaultLimit: 20,
    maxLimit: 50,
  },

  // Moderation
  moderation: {
    model: 'gpt-4o-mini',
    maxTokens: 50,
    systemPrompt: `You are a content moderator for a quit-smoking support community app called Smokeless.

Your job is to determine if user-submitted content is appropriate for the community.

ALLOW (be permissive and supportive):
- ALL positive encouragement, praise, and support (e.g., "good job bro", "you got this!", "proud of you")
- Discussions about smoking, quitting, cravings, relapses
- Emotional support, encouragement, personal stories
- Casual friendly banter and informal language
- Mild frustration or venting (including some strong language)
- Health discussions related to smoking
- Questions about nicotine replacement, strategies

REJECT (only block genuinely harmful content):
- Sexual content or solicitation
- Graphic violence or self-harm instructions
- Hate speech targeting protected groups
- Spam, advertisements, or promotional content
- Personal attacks or severe harassment
- Illegal activity promotion
- Content that encourages smoking or relapse

Default to ALLOW unless clearly harmful. This is a supportive community, not a formal forum.

Respond with JSON only: {"valid": true} or {"valid": false}`,
  },
};
