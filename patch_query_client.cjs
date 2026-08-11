const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/const queryClient = new QueryClient\(\);/,
`const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes caching
      gcTime: 1000 * 60 * 10, // 10 minutes garbage collection
      refetchOnWindowFocus: false,
    },
  },
});`);

if (!code.includes('react-helmet-async')) {
  code = `import { HelmetProvider } from "react-helmet-async";\n` + code;
  code = code.replace(/<QueryClientProvider client=\{queryClient\}>/, `<QueryClientProvider client={queryClient}>\n    <HelmetProvider>`);
  code = code.replace(/<\/QueryClientProvider>/, `    </HelmetProvider>\n  </QueryClientProvider>`);
}

if (!code.includes('ErrorBoundary')) {
  code = `import { ErrorBoundary } from "react-error-boundary";\n` + code;
  code = code.replace(/<AppContent \/>/, `<ErrorBoundary fallback={<div className="p-8 text-center"><h2 className="text-2xl font-bold mb-4">Something went wrong</h2><p className="text-muted-foreground mb-4">The application encountered an unexpected error.</p><button onClick={() => window.location.reload()} className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium">Reload Page</button></div>}>\n        <AppContent />\n      </ErrorBoundary>`);
}

fs.writeFileSync('src/App.tsx', code);
console.log("Patched App.tsx with Cache, HelmetProvider, and ErrorBoundary");
