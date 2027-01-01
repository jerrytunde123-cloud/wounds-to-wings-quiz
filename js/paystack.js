// Paystack test public key — replace with your real key before going live
const PAYSTACK_PUBLIC_KEY = 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxx';

function payWithPaystack(chapterId, modal) {
  if (typeof PaystackPop === 'undefined') {
    alert('Paystack script not loaded. Add the Paystack inline script to quiz.html/index.html.');
    return;
  }

  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: 'user@example.com', // no login — use a placeholder
    amount: 10000, // ₦100 in kobo
    currency: 'NGN',
    metadata: { chapterId },
    callback: function (response) {
      // ⚠️ DEMO ONLY — in production, verify response.reference on your backend
      unlockChapter(chapterId);
      modal.remove();
      alert('Payment successful — chapter unlocked (demo mode).');
    },
    onClose: function () {
      alert('Payment window closed.');
    }
  });
  handler.openIframe();
}
