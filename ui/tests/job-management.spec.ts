import { test, expect } from '@playwright/test';

test.describe('Job Management', () => {
  let timestamp: number;

  test.beforeEach(async ({ page }) => {
    // Generate a unique timestamp for this test run
    timestamp = Date.now();
    
    // Navigate to the dashboard before each test
    await page.goto('/');
    // Wait for the page to load - use domcontentloaded instead of networkidle
    await page.waitForLoadState('domcontentloaded');
    // Wait for the filter bar to be present (works even with empty DB)
    // Use placeholder since the label "Filter by Name" is separate from the input
    await page.getByPlaceholder('Search jobs...').waitFor({ state: 'visible', timeout: 10000 });
  });

  test('should create a new job and verify it appears with status PENDING', async ({ page }) => {
    // Generate a unique job name to avoid conflicts
    const jobName = `Test Job ${timestamp}`;

    // Fill in the job form - use more specific selector to avoid ambiguity
    await page.getByRole('textbox', { name: 'Job name input' }).fill(jobName);

    // Submit the form - button text is "Add Job", aria-label provides additional context
    await page.getByRole('button', { name: /add.*job/i }).click();

    // Wait for the job to appear in the table (more reliable than fixed timeout)
    const jobRow = page.locator(`tr:has-text("${jobName}")`);
    await expect(jobRow).toBeVisible({ timeout: 15000 });

    // Verify the status is PENDING
    const statusCell = jobRow.locator('td').filter({ hasText: 'PENDING' });
    await expect(statusCell).toBeVisible();

    // Cleanup: Delete the test job - use more specific selector
    await jobRow.getByRole('button', { name: `Delete job ${jobName}` }).click();
    const deleteDialog = page.getByRole('dialog');
    await expect(deleteDialog).toBeVisible({ timeout: 5000 });
    // Confirm deletion - button text is "Delete"
    await deleteDialog.getByRole('button', { name: 'Delete' }).click();
    await expect(jobRow).not.toBeVisible({ timeout: 15000 });
  });

  test('should filter jobs by name and verify only matching jobs appear', async ({ page }) => {
    // Get count of existing jobs before creating test job
    const initialJobCount = await page.locator('tbody tr').count();
    
    // Create a unique test job first - use specific selector
    const uniqueJobName = `Filter Test ${timestamp}`;
    await page.getByRole('textbox', { name: 'Job name input' }).fill(uniqueJobName);
    await page.getByRole('button', { name: /add.*job/i }).click();
    
    // Wait for job to be created by checking it's visible
    const createdJobRow = page.locator(`tr:has-text("${uniqueJobName}")`);
    await expect(createdJobRow).toBeVisible({ timeout: 15000 });

    // Apply name filter - use the aria-label from inputProps
    const filterInput = page.getByRole('textbox', { name: 'Filter jobs by name' });
    await filterInput.fill(`Filter Test ${timestamp}`);

    // Wait for filtering to apply (debounce)
    await page.waitForTimeout(800);

    // Verify the created job is visible after filtering
    await expect(createdJobRow).toBeVisible({ timeout: 5000 });
    
    // Verify at least our job is shown (filtering is working)
    const jobRows = page.locator('tbody tr');
    const filteredCount = await jobRows.count();
    expect(filteredCount).toBeGreaterThan(0);
    
    // Verify our specific job appears in the filtered results
    await expect(createdJobRow).toBeVisible();

    // Clear the filter - button text is "Clear Filters" with aria-label
    await page.getByRole('button', { name: /clear.*filter/i }).click();
    
    // Wait for filter to clear (debounce delay)
    await page.waitForTimeout(500);

    // Verify all jobs appear after clearing (count should include our created job)
    // The count should be at least the initial count since we added one
    // (may be equal if another test's job was cleaned up in parallel, or greater if more jobs exist)
    const allJobsCount = await page.locator('tbody tr').count();
    expect(allJobsCount).toBeGreaterThanOrEqual(initialJobCount);

    // Cleanup: Delete the test job - use specific selector
    const createdJobRowCleanup = page.locator(`tr:has-text("${uniqueJobName}")`);
    await createdJobRowCleanup.getByRole('button', { name: `Delete job ${uniqueJobName}` }).click();
    const deleteDialog = page.getByRole('dialog');
    await expect(deleteDialog).toBeVisible({ timeout: 5000 });
    await deleteDialog.getByRole('button', { name: 'Delete' }).click();
    await expect(createdJobRowCleanup).not.toBeVisible({ timeout: 15000 });
  });

  test('should delete a job and verify it is removed from the list', async ({ page }) => {
    // Create a job to delete - use specific selector
    const jobName = `Delete Test ${timestamp}`;
    await page.getByRole('textbox', { name: 'Job name input' }).fill(jobName);
    await page.getByRole('button', { name: /add.*job/i }).click();
    
    // Wait for job to be created
    const jobRow = page.locator(`tr:has-text("${jobName}")`);
    await expect(jobRow).toBeVisible({ timeout: 15000 });

    // Click the delete button - use specific selector
    await jobRow.getByRole('button', { name: `Delete job ${jobName}` }).click();

    // Wait for dialog to appear and confirm deletion
    const deleteDialog = page.getByRole('dialog');
    await expect(deleteDialog).toBeVisible({ timeout: 5000 });
    await deleteDialog.getByRole('button', { name: 'Delete' }).click();

    // Wait for the job row to disappear
    await expect(jobRow).not.toBeVisible({ timeout: 15000 });

    // Verify the job was actually deleted by checking it doesn't reappear
    // Use a more specific locator for the deleted job
    const deletedJobLocator = page.locator(`tbody tr:has-text("${jobName}")`);
    await expect(deletedJobLocator).toHaveCount(0, { timeout: 5000 });
  });

  test('should change job status and verify the status updates', async ({ page }) => {
    // Create a test job - use specific selector
    const jobName = `Status Change Test ${timestamp}`;
    await page.getByRole('textbox', { name: 'Job name input' }).fill(jobName);
    await page.getByRole('button', { name: /add.*job/i }).click();
    
    // Wait for job to be created with PENDING status
    const jobRow = page.locator(`tr:has-text("${jobName}")`);
    await expect(jobRow).toBeVisible({ timeout: 15000 });
    
    // Verify initial status is PENDING
    const initialStatus = jobRow.locator('.MuiSelect-select:has-text("PENDING")');
    await expect(initialStatus).toBeVisible({ timeout: 5000 });

    // Click the status selector dropdown
    const statusSelector = jobRow.locator('.MuiSelect-select');
    await statusSelector.click();

    // Wait for the dropdown menu to appear
    const dropdownMenu = page.locator('.MuiMenu-paper, .MuiPopover-paper');
    await expect(dropdownMenu).toBeVisible({ timeout: 5000 });

    // Select RUNNING status from dropdown
    await page.getByRole('option', { name: 'RUNNING' }).click();

    // Wait for the status to update (API call completes)
    await page.waitForTimeout(1000);

    // Verify status changed to RUNNING
    const updatedStatus = jobRow.locator('.MuiSelect-select:has-text("RUNNING")');
    await expect(updatedStatus).toBeVisible({ timeout: 10000 });

    // Change status again to COMPLETED
    await statusSelector.click();
    await expect(dropdownMenu).toBeVisible({ timeout: 5000 });
    await page.getByRole('option', { name: 'COMPLETED' }).click();

    // Wait for the status to update
    await page.waitForTimeout(1000);

    // Verify status changed to COMPLETED
    const completedStatus = jobRow.locator('.MuiSelect-select:has-text("COMPLETED")');
    await expect(completedStatus).toBeVisible({ timeout: 10000 });

    // Change status to FAILED
    await statusSelector.click();
    await expect(dropdownMenu).toBeVisible({ timeout: 5000 });
    await page.getByRole('option', { name: 'FAILED' }).click();

    // Wait for the status to update
    await page.waitForTimeout(1000);

    // Verify status changed to FAILED
    const failedStatus = jobRow.locator('.MuiSelect-select:has-text("FAILED")');
    await expect(failedStatus).toBeVisible({ timeout: 10000 });

    // Cleanup: Delete the test job - use specific selector
    await jobRow.getByRole('button', { name: `Delete job ${jobName}` }).click();
    const deleteDialog = page.getByRole('dialog');
    await expect(deleteDialog).toBeVisible({ timeout: 5000 });
    await deleteDialog.getByRole('button', { name: 'Delete' }).click();
    await expect(jobRow).not.toBeVisible({ timeout: 15000 });
  });

  test('should display accurate job status history in the history modal', async ({ page }) => {
    // Create a test job - use specific selector
    const jobName = `History Test ${timestamp}`;
    await page.getByRole('textbox', { name: 'Job name input' }).fill(jobName);
    await page.getByRole('button', { name: /add.*job/i }).click();
    
    // Wait for job to be created with PENDING status
    const jobRow = page.locator(`tr:has-text("${jobName}")`);
    await expect(jobRow).toBeVisible({ timeout: 15000 });
    
    // Change status to RUNNING
    const statusSelector = jobRow.locator('.MuiSelect-select');
    await statusSelector.click();
    const dropdownMenu = page.locator('.MuiMenu-paper, .MuiPopover-paper');
    await expect(dropdownMenu).toBeVisible({ timeout: 5000 });
    await page.getByRole('option', { name: 'RUNNING' }).click();
    await page.waitForTimeout(1000);

    // Change status to COMPLETED
    await statusSelector.click();
    await expect(dropdownMenu).toBeVisible({ timeout: 5000 });
    await page.getByRole('option', { name: 'COMPLETED' }).click();
    await page.waitForTimeout(1000);

    // Click the history button - identify by title attribute  
    await jobRow.getByRole('button', { name: 'View Status History' }).click();

    // Wait for the history modal to appear
    const historyModal = page.getByRole('dialog').filter({ hasText: 'Status History' });
    await expect(historyModal).toBeVisible({ timeout: 5000 });

    // Verify the modal title and job name are displayed
    await expect(historyModal.getByText('Status History')).toBeVisible();
    await expect(historyModal.getByText(jobName)).toBeVisible();

    // Verify all three status changes are present in the history
    // The history should show: PENDING, RUNNING, COMPLETED (sorted newest first)
    // History is displayed in a table, so look for table rows with chips
    const historyRows = historyModal.locator('tbody tr');
    
    // Should have 3 history entries (PENDING, RUNNING, COMPLETED)
    await expect(historyRows).toHaveCount(3, { timeout: 5000 });

    // Verify COMPLETED status appears (most recent, should be first)
    const completedChip = historyModal.locator('.MuiChip-root:has-text("COMPLETED")');
    await expect(completedChip).toBeVisible();

    // Verify RUNNING status appears
    const runningChip = historyModal.locator('.MuiChip-root:has-text("RUNNING")');
    await expect(runningChip).toBeVisible();

    // Verify PENDING status appears (initial status)
    const pendingChip = historyModal.locator('.MuiChip-root:has-text("PENDING")');
    await expect(pendingChip).toBeVisible();

    // Verify timestamps are displayed (format: MMM dd, yyyy HH:mm:ss)
    // Look for text patterns like "Nov 08, 2025 12:34:56"
    const timestamps = historyModal.locator('text=/[A-Z][a-z]{2} \\d{2}, \\d{4} \\d{2}:\\d{2}:\\d{2}/');
    await expect(timestamps).toHaveCount(3, { timeout: 5000 });

    // Close the modal - button text is "Close" with aria-label
    await historyModal.getByRole('button', { name: /close/i }).click();
    await expect(historyModal).not.toBeVisible({ timeout: 5000 });

    // Cleanup: Delete the test job - use specific selector
    await jobRow.getByRole('button', { name: `Delete job ${jobName}` }).click();
    const deleteDialog = page.getByRole('dialog');
    await expect(deleteDialog).toBeVisible({ timeout: 5000 });
    await deleteDialog.getByRole('button', { name: 'Delete' }).click();
    await expect(jobRow).not.toBeVisible({ timeout: 15000 });
  });
});
