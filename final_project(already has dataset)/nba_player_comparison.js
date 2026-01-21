var selectedPlayers = window.selectedPlayers || [];

document.addEventListener('playerSelectionChanged', function(e) {
    selectedPlayers = e.detail;
    updatePlayerComparison();
});

function updatePlayerComparison() {
    const container = d3.select("#player-comparison");
    if (container.empty()) return;

    container.selectAll("*").remove();

    if (selectedPlayers.length === 0) {
        container.append("div")
            .style("text-align", "center")
            .style("padding", "50px")
            .style("color", "var(--muted-text)")
            .html("<p style='font-size: 18px;'>點擊散點圖上的球員即可查看詳細資料</p><p style='font-size: 14px; margin-top: 10px;'>可選取多位球員進行比較</p>");
        return;
    }

    d3.csv("nba_2022-23_player_salary.csv").then(function(data) {
        data.forEach(function(d) {
            d.PTS = parseFloat(d.PTS) || 0;
            d.TRB = parseFloat(d.TRB) || 0;
            d.AST = parseFloat(d.AST) || 0;
            d.STL = parseFloat(d.STL) || 0;
            d.BLK = parseFloat(d.BLK) || 0;
            d.DRB = parseFloat(d.DRB) || 0;
            d['FG%'] = parseFloat(d['FG%']) || 0;
            d['3P%'] = parseFloat(d['3P%']) || 0;
            d['FT%'] = parseFloat(d['FT%']) || 0;
            d.Salary = parseFloat(d.Salary) || 0;
        });

        const playerData = data.filter(d => selectedPlayers.includes(d['Player Name']));
        if (playerData.length === 0) {
            container.append("div")
                .style("text-align", "center")
                .style("padding", "50px")
                .style("color", "#f5576c")
                .html(`<p style='font-size: 18px;'>找不到已選取的球員資料</p><p style='font-size: 14px; margin-top: 10px;'>已選取球員：${selectedPlayers.join(", ")}</p>`);
            return;
        }

        container.append("h3")
            .style("color", "var(--accent-color)")
            .style("margin-bottom", "20px")
            .style("font-size", "1.5em")
            .text(`已選取 ${playerData.length} 位球員`);

        container.append("button")
            .text("清除選取")
            .style("margin-bottom", "20px")
            .style("padding", "10px 20px")
            .style("background", "linear-gradient(135deg, var(--accent-color), var(--accent-strong))")
            .style("color", "var(--primary-color)")
            .style("border", "none")
            .style("border-radius", "8px")
            .style("cursor", "pointer")
            .style("font-weight", "700")
            .on("click", function() {
                selectedPlayers = [];
                document.dispatchEvent(new CustomEvent('playerSelectionChanged', { detail: [] }));
            });

        createMainGroupBarChart(container, playerData);
        const chartsContainer = container.append("div")
            .style("display", "grid")
            .style("grid-template-columns", "repeat(auto-fit, minmax(300px, 1fr))")
            .style("gap", "20px")
            .style("margin-top", "20px");
        createShootingEfficiencyChart(chartsContainer, playerData);
        createDefenseStatsChart(chartsContainer, playerData);
        createPlayerDetailsTable(container, playerData);
    }).catch(function(err) {
        console.error("載入球員資料出錯", err);
        d3.select("#player-comparison").append("div")
            .style("text-align", "center")
            .style("padding", "50px")
            .style("color", "#f5576c")
            .html(`<p style='font-size: 18px;'>載入球員資料失敗</p>`);
    });
}

function createMainGroupBarChart(container, playerData) {
    const card = container.append("div").attr("class", "chart-card");
    card.append("h4").text("球員數據比較 - 群組長條圖");

    const width = 1000;
    const height = 500;
    const margin = { top: 40, right: 40, bottom: 100, left: 80 };
    const svg = card.append("svg").attr("width", width).attr("height", height);
    const chartGroup = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const categories = [
        { key: "PTS", label: "得分", color: "#667eea" },
        { key: "TRB", label: "籃板", color: "#f093fb" },
        { key: "AST", label: "助攻", color: "#4facfe" },
        { key: "STL", label: "抄截", color: "#43e97b" },
        { key: "BLK", label: "阻攻", color: "#fa709a" }
    ];

    const maxValue = d3.max(playerData, d => d3.max(categories, c => d[c.key] || 0));
    const xScale = d3.scaleBand().domain(playerData.map(d => d['Player Name'])).range([0, chartWidth]).padding(0.2);
    const yScale = d3.scaleLinear().domain([0, maxValue * 1.15]).range([chartHeight, 0]);
    const xSubgroup = d3.scaleBand().domain(categories.map(c => c.key)).range([0, xScale.bandwidth()]).padding(0.1);

    chartGroup.selectAll(".grid-line")
        .data(yScale.ticks(8))
        .enter()
        .append("line")
        .attr("class", "grid-line")
        .attr("x1", 0)
        .attr("x2", chartWidth)
        .attr("y1", d => yScale(d))
        .attr("y2", d => yScale(d))
        .attr("stroke", "var(--border-color)")
        .attr("stroke-dasharray", "3,3");

    playerData.forEach(player => {
        categories.forEach(category => {
            const value = player[category.key] || 0;
            const x = xScale(player['Player Name']) + xSubgroup(category.key);
            const y = yScale(value);
            chartGroup.append("rect")
                .attr("x", x)
                .attr("y", y)
                .attr("width", xSubgroup.bandwidth())
                .attr("height", chartHeight - y)
                .attr("fill", category.color)
                .attr("opacity", 0.8)
                .attr("rx", 3)
                .style("cursor", "pointer")
                .on("mouseover", function(event) {
                    d3.select(this)
                        .transition()
                        .duration(200)
                        .attr("opacity", 1)
                        .attr("y", y - 3)
                        .attr("height", chartHeight - y + 3);
                    const tooltip = d3.select("body").append("div").attr("class", "tooltip").style("opacity", 0);
                    tooltip.transition().duration(200).style("opacity", .95);
                    tooltip.html(`<strong>${player['Player Name']}</strong><br/>${category.label}: ${value.toFixed(1)}<br/><span style="font-size: 11px; color: var(--muted-text);">球隊：${player.Team}</span>`)
                        .style("left", (event.pageX + 15) + "px")
                        .style("top", (event.pageY - 28) + "px");
                })
                .on("mouseout", function() {
                    d3.select(this)
                        .transition()
                        .duration(200)
                        .attr("opacity", 0.8)
                        .attr("y", y)
                        .attr("height", chartHeight - y);
                    d3.selectAll(".tooltip").remove();
                });
        });
    });

    const xAxis = chartGroup.append("g").attr("transform", `translate(0, ${chartHeight})`).call(d3.axisBottom(xScale));
    xAxis.selectAll("text")
        .style("text-anchor", "end")
        .attr("dx", "-.8em")
        .attr("dy", ".15em")
        .attr("transform", "rotate(-45)")
        .style("fill", "var(--text-color)")
        .style("font-size", "12px");

    const yAxis = chartGroup.append("g").call(d3.axisLeft(yScale));
    yAxis.selectAll("text").style("fill", "var(--text-color)");
    yAxis.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", -60)
        .attr("x", -chartHeight / 2)
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("fill", "var(--text-color)")
        .text("數值");

    const legend = card.append("div")
        .style("display", "flex")
        .style("gap", "20px")
        .style("justify-content", "center")
        .style("margin-top", "20px")
        .style("flex-wrap", "wrap");
    categories.forEach(cat => {
        const item = legend.append("div")
            .style("display", "flex")
            .style("align-items", "center")
            .style("gap", "8px");
        item.append("div")
            .style("width", "20px")
            .style("height", "20px")
            .style("background", cat.color)
            .style("border-radius", "4px");
        item.append("span")
            .style("color", "var(--text-color)")
            .text(cat.label);
    });
}

function createShootingEfficiencyChart(container, playerData) {
    const card = container.append("div").attr("class", "chart-card");
    card.append("h4").text("投籃命中率 (%)");

    const width = 300;
    const height = 250;
    const margin = { top: 20, right: 20, bottom: 60, left: 60 };
    const svg = card.append("svg").attr("width", width).attr("height", height);
    const chartGroup = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const stats = ['FG%', '3P%', 'FT%'];
    const xScale = d3.scaleBand().domain(playerData.map(d => d['Player Name'])).range([0, chartWidth]).padding(0.2);
    const yScale = d3.scaleLinear().domain([0, 100]).range([chartHeight, 0]);
    const colorScale = d3.scaleOrdinal().domain(stats).range(['#ff6b6b', '#4ecdc4', '#ffe66d']);
    const xSubgroup = d3.scaleBand().domain(stats).range([0, xScale.bandwidth()]).padding(0.05);

    playerData.forEach(player => {
        stats.forEach(stat => {
            const value = (player[stat] || 0) * 100;
            chartGroup.append("rect")
                .attr("x", xScale(player['Player Name']) + xSubgroup(stat))
                .attr("y", yScale(value))
                .attr("width", xSubgroup.bandwidth())
                .attr("height", chartHeight - yScale(value))
                .attr("fill", colorScale(stat))
                .attr("opacity", 0.8)
                .on("mouseover", function(event) {
                    const tooltip = d3.select("body").append("div").attr("class", "tooltip").style("opacity", .9);
                    tooltip.html(`${player['Player Name']}<br/>${stat}: ${value.toFixed(1)}%`)
                        .style("left", (event.pageX + 10) + "px")
                        .style("top", (event.pageY - 28) + "px");
                })
                .on("mouseout", function() {
                    d3.selectAll(".tooltip").remove();
                });
        });
    });

    const xAxis = chartGroup.append("g").attr("transform", `translate(0, ${chartHeight})`).call(d3.axisBottom(xScale));
    xAxis.selectAll("text")
        .style("text-anchor", "end")
        .attr("transform", "rotate(-45)")
        .style("fill", "var(--text-color)")
        .style("font-size", "10px");

    const yAxis = chartGroup.append("g").call(d3.axisLeft(yScale).tickFormat(d => d + "%"));
    yAxis.selectAll("text").style("fill", "var(--text-color)");

    const legend = card.append("div")
        .style("display", "flex")
        .style("gap", "15px")
        .style("margin-top", "10px")
        .style("justify-content", "center");
    stats.forEach(stat => {
        const item = legend.append("div")
            .style("display", "flex")
            .style("align-items", "center")
            .style("gap", "5px");
        item.append("div")
            .style("width", "15px")
            .style("height", "15px")
            .style("background", colorScale(stat))
            .style("border-radius", "3px");
        item.append("span")
            .style("font-size", "12px")
            .style("color", "var(--text-color)")
            .text(stat);
    });
}

function createDefenseStatsChart(container, playerData) {
    const card = container.append("div").attr("class", "chart-card");
    card.append("h4").text("防守數據 (抄截/阻攻/防守籃板)");

    const width = 300;
    const height = 250;
    const margin = { top: 20, right: 20, bottom: 60, left: 60 };
    const svg = card.append("svg").attr("width", width).attr("height", height);
    const chartGroup = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const stats = ['STL', 'BLK', 'DRB'];
    const statLabels = { "STL": "抄截", "BLK": "阻攻", "DRB": "防守籃板" };
    const maxValue = d3.max(playerData, d => d3.max(stats, s => d[s] || 0));
    const xScale = d3.scaleBand().domain(playerData.map(d => d['Player Name'])).range([0, chartWidth]).padding(0.2);
    const yScale = d3.scaleLinear().domain([0, maxValue * 1.1]).range([chartHeight, 0]);
    const colorScale = d3.scaleOrdinal().domain(stats).range(['#95e1d3', '#f38181', '#aa96da']);
    const xSubgroup = d3.scaleBand().domain(stats).range([0, xScale.bandwidth()]).padding(0.05);

    playerData.forEach(player => {
        stats.forEach(stat => {
            const value = player[stat] || 0;
            chartGroup.append("rect")
                .attr("x", xScale(player['Player Name']) + xSubgroup(stat))
                .attr("y", yScale(value))
                .attr("width", xSubgroup.bandwidth())
                .attr("height", chartHeight - yScale(value))
                .attr("fill", colorScale(stat))
                .attr("opacity", 0.8)
                .on("mouseover", function(event) {
                    const tooltip = d3.select("body").append("div").attr("class", "tooltip").style("opacity", .9);
                    tooltip.html(`${player['Player Name']}<br/>${statLabels[stat]}: ${value.toFixed(1)}`)
                        .style("left", (event.pageX + 10) + "px")
                        .style("top", (event.pageY - 28) + "px");
                })
                .on("mouseout", function() {
                    d3.selectAll(".tooltip").remove();
                });
        });
    });

    const xAxis = chartGroup.append("g").attr("transform", `translate(0, ${chartHeight})`).call(d3.axisBottom(xScale));
    xAxis.selectAll("text")
        .style("text-anchor", "end")
        .attr("transform", "rotate(-45)")
        .style("fill", "var(--text-color)")
        .style("font-size", "10px");

    const yAxis = chartGroup.append("g").call(d3.axisLeft(yScale));
    yAxis.selectAll("text").style("fill", "var(--text-color)");

    const legend = card.append("div")
        .style("display", "flex")
        .style("gap", "15px")
        .style("margin-top", "10px")
        .style("justify-content", "center");
    stats.forEach(stat => {
        const item = legend.append("div")
            .style("display", "flex")
            .style("align-items", "center")
            .style("gap", "5px");
        item.append("div")
            .style("width", "15px")
            .style("height", "15px")
            .style("background", colorScale(stat))
            .style("border-radius", "3px");
        item.append("span")
            .style("font-size", "12px")
            .style("color", "var(--text-color)")
            .text(statLabels[stat]);
    });
}

function createPlayerDetailsTable(container, playerData) {
    const card = container.append("div")
        .attr("class", "chart-card")
        .style("grid-column", "1 / -1");
    card.append("h4").text("球員詳細資料");

    const table = card.append("table");
    const headers = ["球員", "球隊", "位置", "PTS", "REB", "AST", "STL", "BLK", "FG%", "3P%", "FT%", "薪資"];
    table.append("thead").append("tr")
        .selectAll("th")
        .data(headers)
        .enter()
        .append("th")
        .text(d => d);

    const tbody = table.append("tbody");
    playerData.forEach((player, i) => {
        const row = tbody.append("tr");
        row.append("td").text(player['Player Name']);
        row.append("td").text(player.Team);
        row.append("td").text(player.Position);
        row.append("td").text((player.PTS || 0).toFixed(1));
        row.append("td").text((player.TRB || 0).toFixed(1));
        row.append("td").text((player.AST || 0).toFixed(1));
        row.append("td").text((player.STL || 0).toFixed(1));
        row.append("td").text((player.BLK || 0).toFixed(1));
        row.append("td").text(((player['FG%'] || 0) * 100).toFixed(1) + "%");
        row.append("td").text(((player['3P%'] || 0) * 100).toFixed(1) + "%");
        row.append("td").text(((player['FT%'] || 0) * 100).toFixed(1) + "%");
        const salary = player.Salary || 0;
        row.append("td").text(salary ? `$${(salary / 1000000).toFixed(1)}M` : "-");
    });
}

window.addEventListener('load', function() {
    updatePlayerComparison();
});
