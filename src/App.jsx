import { useState, useCallback } from 'react';
import Landing from './components/Landing';
import Processing from './components/Processing';
import Dashboard from './components/Dashboard';
import { parseCSV } from './utils/csvParser';
import { generateSampleData } from './utils/sampleData';
import { callClaudeAPI, getFallbackInsights } from './utils/claudeApi';

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [platform, setPlatform] = useState('instagram');
  const [parsedData, setParsedData] = useState(null);
  const [insights, setInsights] = useState(null);
  const [processingStep, setProcessingStep] = useState(0);
  const [error, setError] = useState(null);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('cl_api_key') || import.meta.env.VITE_ANTHROPIC_API_KEY || '');

  const saveApiKey = useCallback((key) => {
    setApiKey(key);
    localStorage.setItem('cl_api_key', key);
  }, []);

  const handleFile = useCallback(
    async (file) => {
      setError(null);
      setScreen('processing');
      setProcessingStep(0);

      try {
        await delay(700);
        setProcessingStep(1);
        const data = await parseCSV(file, platform);
        setParsedData(data);

        await delay(600);
        setProcessingStep(2);
        await delay(700);
        setProcessingStep(3);

        let aiInsights;
        if (apiKey && apiKey.trim().startsWith('sk-ant-')) {
          try {
            aiInsights = await callClaudeAPI(apiKey.trim(), data, platform);
          } catch (apiErr) {
            console.error('Claude API error:', apiErr);
            setError(`AI analysis used fallback mode — ${apiErr.message.substring(0, 80)}`);
            aiInsights = getFallbackInsights(data);
          }
        } else {
          aiInsights = getFallbackInsights(data);
          if (!apiKey) {
            setError('No API key provided — showing sample AI insights. Add your Claude API key for real analysis.');
          }
        }
        setInsights(aiInsights);

        await delay(400);
        setScreen('dashboard');
      } catch (err) {
        setError(err.message);
        setScreen('landing');
      }
    },
    [platform, apiKey]
  );

  const handleSampleData = useCallback(() => {
    const file = generateSampleData(platform);
    handleFile(file);
  }, [platform, handleFile]);

  const handleReset = useCallback(() => {
    setScreen('landing');
    setParsedData(null);
    setInsights(null);
    setError(null);
    setProcessingStep(0);
  }, []);

  return (
    <div className="grain-overlay">
      {screen === 'landing' && (
        <Landing
          platform={platform}
          setPlatform={setPlatform}
          onFileUpload={handleFile}
          onSampleData={handleSampleData}
          apiKey={apiKey}
          onApiKeyChange={saveApiKey}
          error={error}
          onErrorDismiss={() => setError(null)}
        />
      )}
      {screen === 'processing' && (
        <Processing step={processingStep} platform={platform} />
      )}
      {screen === 'dashboard' && parsedData && (
        <Dashboard
          data={parsedData}
          insights={insights}
          platform={platform}
          apiKey={apiKey}
          onApiKeyChange={saveApiKey}
          onReset={handleReset}
          error={error}
          onErrorDismiss={() => setError(null)}
        />
      )}
    </div>
  );
}
