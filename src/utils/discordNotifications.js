const DISPATCH_ENDPOINT = 'https://vaibhav-jain-portfolio.vercel.app/api/dispatch';

export const dispatchNotification = async ({ type, payload }) => {
  const response = await fetch(DISPATCH_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, payload })
  });

  if (!response.ok) {
    throw new Error(`Notification relay returned HTTP ${response.status}.`);
  }
};
