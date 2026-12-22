---
name: placement-test
description: Run a free inbox placement test with BurnedInbox. Use when someone asks whether their email lands in the inbox or spam, why replies dropped, or wants to test a mailbox before a campaign.
---

# Placement test

1. You need the mailbox they send from and who they email: businesses, people on personal addresses, or both. Ask only for what is missing.
2. Call `start_placement_test`. Give them every address and the code exactly as returned. They send their own real email from that mailbox, with the code anywhere in it, one email to each address if they can.
3. If they send through a cold email tool, pass `sending_through: "sequencer"`. Results then take up to six hours. Give them the results page to come back to.
4. When they say it is sent, call `get_placement_results`. Wait at least 30 seconds between calls. Use `finish_placement_test` only when they say they are done sending: what hasn't arrived then counts as not received.
5. Answer in this order: where it landed, which provider is the problem, the first thing to fix. Offer the rest.
6. Offer a public link once the test is done. Leave `show_mailbox` off unless they ask for it.

For a setup question alone, call `check_mailbox_setup`.

Never ask for a mailbox password, never promise the inbox, and never call a domain burned from one test. "Not checked" is a seed inbox BurnedInbox could not read: leave it out of the count.
