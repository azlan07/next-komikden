'use client';

import { useState } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { gql } from '../lib/client.mjs';

// Runs mutations one batch at a time and reports failures. Returns false when it failed.
export default function useAction() {
  const [busy, setBusy] = useState(false);
  const { showToast } = useToast();

  async function run(task, done) {
    setBusy(true);
    try {
      await (typeof task === 'function' ? task(gql) : gql(...task));
      if (done) showToast(done, 'success');
      return true;
    } catch (failure) {
      showToast(failure.message, 'error');
      return false;
    } finally {
      setBusy(false);
    }
  }
  return [busy, run];
}
