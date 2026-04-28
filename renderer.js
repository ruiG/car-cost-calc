/**
 * Car Ownership Cost Calculator - Rendering functions
 * 
 * All DOM manipulation and Chart.js integration happens here.
 * Receives state and calculated data, returns no values, only side effects (DOM updates).
 */

/**
 * Render the list of car cards
 * Called when cars are added/removed or when details change
 * 
 * @param {Array<Object>} cars - Array of car objects
 * @param {number} maxCars - Maximum number of cars allowed (e.g., 6)
 * @param {Array<Object>} tcoList - Array of TCO results corresponding to each car
 */
function renderCarCards(cars, maxCars, tcoList) {
  const grid = getDom('carsGrid');
  clearElement(grid);
  
  cars.forEach((car, index) => {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'car-card';
    cardDiv.id = 'card-' + car.id;
    cardDiv.innerHTML = generateCarCardHtml(car, tcoList[index]);
    grid.appendChild(cardDiv);
  });
  
  // Show "add vehicle" button only if under max
  if (cars.length < maxCars) {
    const addButton = document.createElement('button');
    addButton.className = 'add-card-btn';
    addButton.innerHTML = `<span style="font-size:24px;font-weight:300;color:var(--color-text-tertiary)">+</span><span>Add vehicle</span>`;
    addButton.onclick = () => appState.addCar();
    grid.appendChild(addButton);
  }
}

/**
 * Generate HTML for a single car card
 * Returns the complete card markup (not inserted into DOM here)
 * 
 * @param {Object} car - Car object
 * @param {Object} tco - Total cost of ownership result from calculateTotalCostOfOwnership
 * @returns {string} HTML string for the card
 */
function generateCarCardHtml(car, tco) {
  const isCash = car.type === 'cash';
  const isLoan = car.type === 'loan';
  const isLease = car.type === 'lease';
  
  return `
    <div class="card-top">
      <div class="card-dot" style="background:${car.color}"></div>
      <input 
        class="name-inp" 
        value="${escapeHtml(car.name)}" 
        placeholder="e.g. 2024 Toyota Camry"
        onchange="appState.updateCarField(${car.id}, 'name', this.value)"
        onkeyup="appState.updateCarField(${car.id}, 'name', this.value)"
      >
      <button class="del-btn" onclick="appState.removeCar(${car.id})" title="Remove">✕</button>
    </div>
    
    <div class="card-body">
      <div class="type-btns">
        <button class="tbtn${isCash ? ' on' : ''}" onclick="appState.setCarType(${car.id}, 'cash')">Cash</button>
        <button class="tbtn${isLoan ? ' on' : ''}" onclick="appState.setCarType(${car.id}, 'loan')">Loan</button>
        <button class="tbtn${isLease ? ' on' : ''}" onclick="appState.setCarType(${car.id}, 'lease')">Lease</button>
      </div>
      
      <div class="fields">
        <div class="f2">
          <div class="field">
            <label>Vehicle price</label>
            <input type="number" value="${car.price}" min="0" oninput="appState.updateCarField(${car.id}, 'price', this.value)">
          </div>
          ${isLoan ? `
            <div class="field">
              <label>Down payment</label>
              <input type="number" value="${car.downPayment}" min="0" oninput="appState.updateCarField(${car.id}, 'downPayment', this.value)">
            </div>
          ` : isLease ? `
            <div class="field">
              <label>Monthly payment</label>
              <input type="number" value="${car.leasePayment}" min="0" oninput="appState.updateCarField(${car.id}, 'leasePayment', this.value)">
            </div>
          ` : `<div></div>`}
        </div>
        
        ${isLoan ? `
          <div class="sect">
            <div class="sect-lbl">Loan details</div>
            <div class="f2">
              <div class="field">
                <label>Interest rate %</label>
                <input type="number" step="0.1" value="${car.loanRate}" min="0" oninput="appState.updateCarField(${car.id}, 'loanRate', this.value)">
              </div>
              <div class="field">
                <label>Term (months)</label>
                <input type="number" value="${car.loanTerm}" min="12" max="96" oninput="appState.updateCarField(${car.id}, 'loanTerm', this.value)">
              </div>
            </div>
          </div>
        ` : ''}
        
        ${isLease ? `
          <div class="sect">
            <div class="sect-lbl">Lease details</div>
            <div class="f2">
              <div class="field">
                <label>Term (months)</label>
                <input type="number" value="${car.leaseTerm}" min="12" max="60" oninput="appState.updateCarField(${car.id}, 'leaseTerm', this.value)">
              </div>
              <div class="field">
                <label>Drive-off / down</label>
                <input type="number" value="${car.leaseDown}" min="0" oninput="appState.updateCarField(${car.id}, 'leaseDown', this.value)">
              </div>
            </div>
            <div class="f2" style="margin-top:8px">
              <div class="field">
                <label>Acquisition fee</label>
                <input type="number" value="${car.acqFee}" min="0" oninput="appState.updateCarField(${car.id}, 'acqFee', this.value)">
              </div>
              <div class="field">
                <label>Disposition fee</label>
                <input type="number" value="${car.dispFee}" min="0" oninput="appState.updateCarField(${car.id}, 'dispFee', this.value)">
              </div>
            </div>
          </div>
        ` : ''}
        
        ${!isLease ? `
          <div class="sect">
            <div class="sect-lbl">Depreciation</div>
            <div class="f2">
              <div class="field">
                <label>Model</label>
                <select onchange="appState.updateCarField(${car.id}, 'depModel', this.value)">
                  <option value="declining"${car.depModel === 'declining' ? ' selected' : ''}>Declining balance</option>
                  <option value="straight"${car.depModel === 'straight' ? ' selected' : ''}>Straight line</option>
                </select>
              </div>
              <div class="field">
                <label>Annual rate %</label>
                <input type="number" step="0.5" value="${car.depRate}" min="0" max="60" oninput="appState.updateCarField(${car.id}, 'depRate', this.value)">
              </div>
            </div>
          </div>
        ` : ''}
        
        <div class="sect">
          <div class="sect-lbl">Annual running costs</div>
          <div class="f3">
            <div class="field">
              <label>Insurance</label>
              <input type="number" value="${car.insurance}" min="0" oninput="appState.updateCarField(${car.id}, 'insurance', this.value)">
            </div>
            <div class="field">
              <label>Fuel</label>
              <input type="number" value="${car.fuel}" min="0" oninput="appState.updateCarField(${car.id}, 'fuel', this.value)">
            </div>
            <div class="field">
              <label>Maintenance</label>
              <input type="number" value="${car.maintenance}" min="0" oninput="appState.updateCarField(${car.id}, 'maintenance', this.value)">
            </div>
          </div>
        </div>
      </div>
      
      <div class="mini-stats" id="miniStats-${car.id}">
        ${generateMiniStatsHtml(car, tco)}
      </div>
    </div>
  `;
}

/**
 * Generate the three-stat summary box for a card
 * Shows: monthly cost, net cost over period, residual value
 * 
 * @param {Object} car - Car object
 * @param {Object} tco - TCO result
 * @returns {string} HTML for mini stats
 */
function generateMiniStatsHtml(car, tco) {
  return `
    <div class="ms">
      <div class="msv">${formatCurrency(tco.mo)}</div>
      <div class="msl">Per month</div>
    </div>
    <div class="ms">
      <div class="msv">${formatCurrency(tco.net)}</div>
      <div class="msl">${appState.years}yr net cost</div>
    </div>
    <div class="ms">
      <div class="msv">${car.type !== 'lease' ? formatCurrency(tco.fv) : '—'}</div>
      <div class="msl">Residual</div>
    </div>
  `;
}

/**
 * Update mini stats for a single car (after field change)
 * 
 * @param {number} carId - ID of car to update
 * @param {Object} tco - New TCO data
 */
function updateMiniStats(carId, tco) {
  const statsEl = getDom('miniStats-' + carId);
  if (statsEl) {
    const car = appState.cars.find(c => c.id === carId);
    statsEl.innerHTML = generateMiniStatsHtml(car, tco);
  }
}

/**
 * Render the comparison table showing all vehicles' costs side-by-side
 * 
 * @param {Array<Object>} cars - Array of car objects
 * @param {Array<Object>} tcoList - Array of TCO results
 */
function renderComparisonTable(cars, tcoList) {
  const tableBody = getDom('comparisonTableBody');
  if (!tableBody) return;
  
  clearElement(tableBody);
  
  cars.forEach((car, index) => {
    const tco = tcoList[index];
    const row = document.createElement('tr');
    
    // Determine best/worst for highlighting
    const netCosts = tcoList.map(t => t.net);
    const isBest = tco.net === Math.min(...netCosts) && cars.length > 1;
    const isWorst = tco.net === Math.max(...netCosts) && cars.length > 1;
    const netCostStyle = isBest ? 'color:var(--color-text-success)' : isWorst ? 'color:var(--color-text-danger)' : '';
    
    const isLoan = car.type === 'loan';
    
    row.innerHTML = `
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div style="width:3px;height:26px;border-radius:2px;background:${car.color};flex-shrink:0"></div>
          <div>
            <div style="font-weight:500;font-size:13px">${escapeHtml(getDisplayName(car.name, car.id))}</div>
          </div>
        </div>
      </td>
      <td>${createBadgeHtml(car.type)}</td>
      <td style="text-align:right">${formatCurrency(tco.upfront)}</td>
      <td style="text-align:right">${formatCurrency(tco.tp)}</td>
      <td style="text-align:right">${isLoan ? formatCurrency(tco.ti) : '—'}</td>
      <td style="text-align:right">${formatCurrency(tco.tr)}</td>
      <td style="text-align:right">${car.type !== 'lease' ? formatCurrency(tco.fv) : '—'}</td>
      <td style="text-align:right;font-weight:500;${netCostStyle}">${formatCurrency(tco.net)}</td>
      <td style="text-align:right;font-weight:500;${netCostStyle}">${formatCurrency(tco.mo)}</td>
    `;
    
    tableBody.appendChild(row);
  });
}

/**
 * Update both Chart.js charts (bar and line)
 * Destroys old instances and creates new ones with fresh data
 * 
 * @param {Array<Object>} cars - Array of car objects
 * @param {Array<Object>} tcoList - Array of TCO results
 * @param {Object} chartInstances - Storage object for chart references
 */
function updateCharts(cars, tcoList, chartInstances, numberOfYears) {
  // Destroy old charts
  if (chartInstances.barChart) {
    chartInstances.barChart.destroy();
    delete chartInstances.barChart;
  }
  if (chartInstances.lineChart) {
    chartInstances.lineChart.destroy();
    delete chartInstances.lineChart;
  }
  
  if (cars.length === 0) return;
  
  // Bar chart: stacked cost breakdown
  createBarChart(cars, tcoList, chartInstances);
  
  // Line chart: cumulative cost over time
  createLineChart(cars, tcoList, chartInstances, numberOfYears);
}

/**
 * Create stacked bar chart showing cost components per vehicle
 * 
 * @param {Array<Object>} cars - Car array
 * @param {Array<Object>} tcoList - TCO array
 * @param {Object} chartInstances - Chart storage
 */
function createBarChart(cars, tcoList, chartInstances) {
  const barCanvas = getDom('barChart');
  if (!barCanvas) return;
  
  const labels = cars.map(car => getDisplayName(car.name, car.id));
  
  // Update legend
  const barLegend = getDom('barLegend');
  if (barLegend) {
    barLegend.innerHTML = [
      ['Upfront', '#888'],
      ['Payments', '#aaa'],
      ['Running', '#ccc'],
      ['Residual credit', '#1D9E75']
    ].map(([label, color]) => createLegendItemHtml(label, color)).join('');
  }
  
  chartInstances.barChart = new Chart(barCanvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Upfront',
          data: tcoList.map(tco => Math.round(tco.upfront)),
          backgroundColor: cars.map(car => car.color + 'cc'),
          stack: 'costs'
        },
        {
          label: 'Payments',
          data: tcoList.map(tco => Math.round(tco.tp)),
          backgroundColor: cars.map(car => car.color + '77'),
          stack: 'costs'
        },
        {
          label: 'Running',
          data: tcoList.map(tco => Math.round(tco.tr)),
          backgroundColor: cars.map(car => car.color + '33'),
          stack: 'costs'
        },
        {
          label: 'Residual',
          data: tcoList.map(tco => -Math.round(tco.fv)),
          backgroundColor: 'rgba(29,158,117,.2)',
          borderColor: '#1D9E75',
          borderWidth: 1,
          stack: 'costs'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              const value = context.raw;
              return context.dataset.label + ': ' + formatCurrency(Math.abs(value), appState.currency);
            }
          }
        }
      },
      scales: {
        x: {
          stacked: true,
          ticks: { color: '#888', font: { size: 10 } },
          grid: { color: 'rgba(128,128,128,0.1)' }
        },
        y: {
          stacked: true,
          ticks: {
            color: '#888',
            font: { size: 10 },
            callback: value => formatCompactNumber(value)
          },
          grid: { color: 'rgba(128,128,128,0.1)' }
        }
      }
    }
  });
}

/**
 * Create line chart showing cumulative cost over years
 * 
 * @param {Array<Object>} cars - Car array
 * @param {Array<Object>} tcoList - TCO array
 * @param {Object} chartInstances - Chart storage
 * @param {number} numberOfYears - Years in the projection
 */
function createLineChart(cars, tcoList, chartInstances, numberOfYears) {
  const lineCanvas = getDom('lineChart');
  if (!lineCanvas) return;
  
  const yearLabels = getYearLabels(numberOfYears);
  
  // Update legend
  const lineLegend = getDom('lineLegend');
  if (lineLegend) {
    lineLegend.innerHTML = cars.map(car => 
      createLegendItemHtml(getDisplayName(car.name, car.id), car.color)
    ).join('');
  }
  
  chartInstances.lineChart = new Chart(lineCanvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: yearLabels,
      datasets: cars.map((car, index) => {
        const tco = tcoList[index];
        
        // Calculate cumulative net cost year by year
        const upfront = car.type === 'cash' ? car.price : 
                        car.type === 'loan' ? car.downPayment : 
                        car.leaseDown + car.acqFee;
        
        const cumulativeData = tco.yr.map((yearData, yearIndex) => {
          let cumulative = upfront;
          for (let i = 0; i <= yearIndex; i++) {
            cumulative += tco.yr[i].payment + tco.yr[i].running + (tco.yr[i].dispFee || 0);
          }
          return Math.round(cumulative - yearData.vehicleValue);
        });
        
        return {
          label: getDisplayName(car.name, car.id),
          data: cumulativeData,
          borderColor: car.color,
          backgroundColor: car.color + '15',
          borderWidth: 2,
          pointBackgroundColor: car.color,
          pointRadius: 3,
          tension: 0.3,
          fill: false
        };
      })
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(context) {
              return context.dataset.label + ': ' + formatCurrency(context.raw, appState.currency);
            }
          }
        }
      },
      scales: {
        x: {
          ticks: { color: '#888', font: { size: 10 } },
          grid: { color: 'rgba(128,128,128,0.1)' }
        },
        y: {
          ticks: {
            color: '#888',
            font: { size: 10 },
            callback: value => formatCompactNumber(value)
          },
          grid: { color: 'rgba(128,128,128,0.1)' }
        }
      }
    }
  });
}

/**
 * Render car tabs and yearly breakdown table for selected car
 * 
 * @param {Array<Object>} cars - All cars
 * @param {Array<Object>} tcoList - All TCO results
 * @param {number} activeCarId - Currently selected car ID
 */
function renderYearlyBreakdown(cars, tcoList, activeCarId) {
  // Render tabs
  const tabsContainer = getDom('carTabs');
  if (tabsContainer) {
    clearElement(tabsContainer);
    cars.forEach(car => {
      const tab = document.createElement('button');
      tab.className = 'ctab' + (activeCarId === car.id ? ' on' : '');
      tab.onclick = () => appState.setActiveCarForBreakdown(car.id);
      tab.innerHTML = `<div style="width:7px;height:7px;border-radius:50%;background:${car.color}"></div>${escapeHtml(getDisplayName(car.name, car.id))}`;
      tabsContainer.appendChild(tab);
    });
  }
  
  // Render breakdown table
  const contentContainer = getDom('breakdownContent');
  if (!contentContainer) return;
  clearElement(contentContainer);
  
  const car = cars.find(c => c.id === activeCarId);
  if (!car) return;
  
  const tco = tcoList.find((_, i) => cars[i].id === activeCarId);
  if (!tco) return;
  
  const isLease = car.type === 'lease';
  const isLoan = car.type === 'loan';
  const isCash = car.type === 'cash';
  const supportsDepreciation = !isLease;
  
  const upfront = isCash ? car.price : isLoan ? car.downPayment : car.leaseDown + car.acqFee;
  const upfrontLabel = isCash ? 'Purchase price' : isLoan ? 'Down payment' : 'Drive-off + fees';
  
  // Header with summary
  const summary = document.createElement('div');
  summary.style.cssText = 'display:flex;gap:20px;flex-wrap:wrap;margin-bottom:12px;padding:10px 12px;background:var(--color-background-secondary);border-radius:var(--border-radius-md);font-size:12px';
  summary.innerHTML = `
    <span><span style="color:var(--color-text-secondary)">${upfrontLabel}: </span><strong>${formatCurrency(upfront)}</strong></span>
    <span><span style="color:var(--color-text-secondary)">${appState.years}yr net cost: </span><strong>${formatCurrency(tco.net)}</strong></span>
    <span><span style="color:var(--color-text-secondary)">Monthly avg: </span><strong>${formatCurrency(tco.mo)}/mo</strong></span>
    ${supportsDepreciation ? `<span><span style="color:var(--color-text-secondary)">Residual: </span><strong>${formatCurrency(tco.fv)}</strong></span>` : ''}
  `;
  contentContainer.appendChild(summary);
  
  // Build table
  const table = document.createElement('table');
  table.className = 'yt';
  
  // Headers
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headerRow.innerHTML = `
    <th>Year</th>
    ${isLoan ? '<th>Loan pmt</th><th>Interest</th><th>Principal</th>' : ''}
    ${isLease ? '<th>Lease pmt</th>' : ''}
    <th>Running</th>
    <th>Insurance</th>
    <th>Fuel</th>
    <th>Maintenance</th>
    ${supportsDepreciation ? '<th>Dep. loss</th><th>Vehicle value</th>' : ''}
    ${isLease ? '<th>Disp. fee</th>' : ''}
    <th>Year total</th>
    <th>Net cumulative</th>
  `;
  thead.appendChild(headerRow);
  table.appendChild(thead);
  
  // Body rows
  const tbody = document.createElement('tbody');
  let cumulative = upfront;
  
  tco.yr.forEach(yearData => {
    const row = document.createElement('tr');
    const yearTotal = yearData.payment + yearData.running + (yearData.dispFee || 0);
    cumulative += yearTotal;
    const netCum = cumulative - yearData.vehicleValue;
    
    row.innerHTML = `
      <td>Year ${yearData.year}</td>
      ${isLoan ? `<td>${formatCurrency(yearData.payment)}</td><td>${formatCurrency(yearData.interest)}</td><td>${formatCurrency(yearData.principal)}</td>` : ''}
      ${isLease ? `<td>${formatCurrency(yearData.payment)}</td>` : ''}
      <td>${formatCurrency(yearData.running)}</td>
      <td>${formatCurrency(yearData.insurance)}</td>
      <td>${formatCurrency(yearData.fuel)}</td>
      <td>${formatCurrency(yearData.maintenance)}</td>
      ${supportsDepreciation ? `<td>${formatCurrency(yearData.depLoss)}</td><td>${formatCurrency(yearData.vehicleValue)}</td>` : ''}
      ${isLease ? `<td>${yearData.dispFee ? formatCurrency(yearData.dispFee) : '—'}</td>` : ''}
      <td style="color:var(--color-text-primary);font-weight:500">${formatCurrency(yearTotal)}</td>
      <td style="color:var(--color-text-primary);font-weight:500">${formatCurrency(netCum)}</td>
    `;
    tbody.appendChild(row);
  });
  
  // Total row
  const totalRow = document.createElement('tr');
  totalRow.className = 'tr';
  totalRow.innerHTML = `
    <td>Total</td>
    ${isLoan ? `<td>${formatCurrency(tco.tp)}</td><td>${formatCurrency(tco.ti)}</td><td>${formatCurrency(tco.tp - tco.ti)}</td>` : ''}
    ${isLease ? `<td>${formatCurrency(tco.tp)}</td>` : ''}
    <td>${formatCurrency(tco.tr)}</td>
    <td>${formatCurrency(tco.yr.reduce((s, r) => s + r.insurance, 0))}</td>
    <td>${formatCurrency(tco.yr.reduce((s, r) => s + r.fuel, 0))}</td>
    <td>${formatCurrency(tco.yr.reduce((s, r) => s + r.maintenance, 0))}</td>
    ${supportsDepreciation ? `<td>${formatCurrency(tco.yr.reduce((s, r) => s + r.depLoss, 0))}</td><td>${formatCurrency(tco.fv)}</td>` : ''}
    ${isLease ? `<td>${formatCurrency(tco.di)}</td>` : ''}
    <td>${formatCurrency(tco.tp + tco.tr + tco.di)}</td>
    <td style="font-weight:500">${formatCurrency(tco.net)}</td>
  `;
  tbody.appendChild(totalRow);
  
  table.appendChild(tbody);
  contentContainer.appendChild(table);
}

/**
 * Toggle visibility of empty state vs comparison section
 * 
 * @param {boolean} hasVehicles - True if cars exist
 */
function toggleEmptyState(hasVehicles) {
  setElementVisibility(getDom('emptyState'), !hasVehicles);
  setElementVisibility(getDom('comparisionSection'), hasVehicles);
}

/**
 * Update year label in the UI
 * 
 * @param {number} years - Number of years
 */
function updateYearLabel(years) {
  const label = getDom('yearLabel');
  if (label) {
    label.textContent = years + ' ' + pluralize(years, 'year');
  }
}
