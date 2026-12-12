const offers = {
  av: ['Request an AV estimate', 'What room needs work? Include the city, number of seats, current equipment and any deadline.'],
  web: ['Request a website quote', 'What does your business do? Include your current site, if any, and what customers need to do there.'],
  prices: ['Compare competitor prices', 'Which products or services do you want to compare, and with which competitors?'],
  pilot: ['Discuss an automation pilot', 'Which task do you repeat, how often, and what software do you use? The Founder pilot starts at $500 setup and $99 per month.'],
  operator: ['Discuss the Operator pilot', 'Which reports or follow-ups need to reach your team? The Operator pilot costs $1,500 setup and $199 per month.'],
  permits: ['Request a 14-day trial', 'List your trade, target cities or ZIP codes and minimum job size. Simon will confirm coverage and a start date. No card required.'],
  regional: ['Ask about regional alerts', 'Which trades and cities do you cover? The regional plan costs $399 per month.'],
  audit: ['Ask about a software audit', 'Which software are you considering replacing? Leave out passwords, account numbers and customer data.'],
  other: ['Contact Simon', 'What would you like to discuss?']
};

const form = document.querySelector('form');
const { service, details } = form.elements;
const statusBox = document.querySelector('#status');
const submit = form.querySelector('button');
const params = new URLSearchParams(location.search);
const source = params.get('source') === 'anvilshare' ? 'Anvilshare' : 'Groundlayer';
const email = document.querySelector('#email-link');
const back = document.querySelector('#return');
if (source === 'Anvilshare') {
  document.querySelector('#brand').textContent = 'Anvilshare · A Groundlayer LLC brand';
  back.href = 'https://anvilshare.ai/';
  back.textContent = 'Back to Anvilshare';
  email.textContent = 'hello@anvilshare.com';
}
if (Object.hasOwn(offers, params.get('service'))) service.value = params.get('service');

function subject() {
  return source + ' / ' + service.selectedOptions[0].textContent;
}
function displayOffer() {
  const [title, prompt] = offers[service.value];
  document.querySelector('#heading').textContent = title;
  document.querySelector('#prompt').textContent = prompt;
  email.href = 'mailto:' + email.textContent + '?subject=' + encodeURIComponent(subject());
  submit.textContent = service.value === 'permits' ? 'Request my trial' : 'Send inquiry';
}

service.addEventListener('change', displayOffer);
details.addEventListener('input', () => details.setCustomValidity(''));
displayOffer();
form.hidden = false;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  if (!details.value.trim()) {
    details.setCustomValidity('Please enter a short description.');
    details.reportValidity();
    return;
  }

  // Match the existing Groundlayer AV handler. Only the allowlisted offer
  // and referring brand go in the subject. The recipient is fixed.
  const data = new FormData(form);
  data.delete('service');
  data.set('_to', 'info@groundlayer.co');
  data.set('_sitename', 'Groundlayer');
  data.set('_subject', subject());
  data.set('details', subject() + '\n' + details.value.trim());
  submit.disabled = true;
  service.disabled = true;
  statusBox.textContent = 'Sending…';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(form.action, { method: 'POST', body: data, signal: controller.signal });
    if (!response.ok || response.redirected) throw new Error();
    const result = await response.json();
    if (!result || result.error || result.ok === false || result.success === false) throw new Error();
    form.hidden = true;
    form.reset();
    statusBox.textContent = 'Inquiry sent. Simon will reply by email.';
  } catch {
    statusBox.textContent = 'Delivery couldn’t be confirmed. Your details are still here. Please call 816-316-0092 or email ' + email.textContent + '.';
  } finally {
    clearTimeout(timer);
    submit.disabled = false;
    service.disabled = false;
    statusBox.focus();
  }
});
