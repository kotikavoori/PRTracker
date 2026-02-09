
export const CONFIG = {
  PROVIDERS: {
    GITHUB: {
      BASE_URL: 'https://api.github.com',
      DEFAULT_REPO: 'facebook/react',
    },
    AZURE_DEVOPS: {
      BASE_URL: 'https://dev.azure.com',
      DEFAULT_ORG: 'microsoft',
    },
  },
  AI: {
    // Note: Gemini API key is handled via process.env.API_KEY as per system requirements
    MODEL_NAME: 'gemini-3-flash-preview',
    DEFAULT_INTENSITY: 'balanced',
    DEFAULT_FOCUS: 'velocity',
  },
  THEME: {
    PRIMARY_COLOR: '#4f46e5',
    SECONDARY_COLOR: '#10b981',
    TRENDLINE_COLOR: '#f43f5e',
  }
};
