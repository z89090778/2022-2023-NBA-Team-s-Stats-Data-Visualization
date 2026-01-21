// Team colors
const teamColors = {
    "ATL": "#E03A3E",  // Atlanta Hawks
    "BOS": "#007A33",  // Boston Celtics
    "BRK": "#FFFFFF",  // Brooklyn Nets
    "CHO": "#1D1160",  // Charlotte Hornets
    "CHI": "#CE1141",  // Chicago Bulls
    "CLE": "#860038",  // Cleveland Cavaliers
    "DAL": "#00538C",  // Dallas Mavericks
    "DEN": "#0E2240",  // Denver Nuggets
    "DET": "#C8102E",  // Detroit Pistons
    "GSW": "#1D428A",  // Golden State Warriors
    "HOU": "#CE1141",  // Houston Rockets
    "IND": "#002D62",  // Indiana Pacers
    "LAC": "#C8102E",  // LA Clippers
    "LAL": "#FDB927",  // Los Angeles Lakers
    "MEM": "#5D76A9",  // Memphis Grizzlies
    "MIA": "#98002E",  // Miami Heat
    "MIL": "#00471B",  // Milwaukee Bucks
    "MIN": "#0C2340",  // Minnesota Timberwolves
    "NOP": "#0C2340",  // New Orleans Pelicans
    "NYK": "#006BB6",  // New York Knicks
    "OKC": "#007AC1",  // Oklahoma City Thunder
    "ORL": "#0077C0",  // Orlando Magic
    "PHI": "#006BB6",  // Philadelphia 76ers
    "PHO": "#1D1160",  // Phoenix Suns
    "POR": "#E03A3E",  // Portland Trail Blazers
    "SAC": "#5A2D81",  // Sacramento Kings
    "SAS": "#C4CED4",  // San Antonio Spurs
    "TOR": "#CE1141",  // Toronto Raptors
    "UTA": "#002B5C",  // Utah Jazz
    "WAS": "#002B5C"   // Washington Wizards
};
// Team city coordinates
const teamLocations = {
    "ATL": [-84.3880, 33.7490], "BOS": [-71.0589, 42.3601], "BRK": [-73.9753, 40.6827],
    "CHO": [-80.8431, 35.2271], "CHI": [-87.6298, 41.8781], "CLE": [-81.6944, 41.4993],
    "DAL": [-96.7970, 32.7767], "DEN": [-104.9903, 39.7392], "DET": [-83.0458, 42.3314],
    "GSW": [-122.4194, 37.7749], "HOU": [-95.3698, 29.7604], "IND": [-86.1581, 39.7684],
    "LAC": [-118.2642, 34.0522], "LAL": [-118.2642, 34.0522], "MEM": [-90.0490, 35.1495],
    "MIA": [-80.1918, 25.7617], "MIL": [-87.9065, 43.0389], "MIN": [-93.2650, 44.9778],
    "NOP": [-90.0715, 29.9511], "NYK": [-74.9936, 40.7505], "OKC": [-97.5164, 35.4676],
    "ORL": [-81.3792, 28.5383], "PHI": [-75.1652, 39.9526], "PHO": [-112.0740, 33.4484],
    "POR": [-122.6587, 45.5122], "SAC": [-121.4944, 38.5816], "SAS": [-98.4936, 29.4241],
    "TOR": [-79.3832, 43.6532], "UTA": [-111.8910, 40.7608], "WAS": [-77.0369, 38.9072]
};

var selectedTeams = [];
var selectedPlayers = [];
var selectedPosition = "ALL";

d3.csv("nba_2022-23_player_salary.csv").then(function(data) {
    data.forEach(function(d) {
        d.totalMinutesBPM = d['Total Minutes'] * d['BPM'];
        d.salary = +d['Salary'] / 1000;
    });
    setupPositionFilter(data);

    const margin = { top: 30, right: 20, bottom: 60, left: 60 },
          width = 960 - margin.left - margin.right,
          height = 500 - margin.top - margin.bottom,
          totalHeight = 1000;

    const svg = d3.select("#scatter-plot").append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", totalHeight)
        .append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

    const x = d3.scaleLinear()
        .domain(d3.extent(data, d => d.totalMinutesBPM))
        .range([0, width]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.salary)])
        .range([height, 0]);

    svg.append("g")
        .attr("transform", "translate(0," + height + ")")
        .call(d3.axisBottom(x).ticks(10))
        .selectAll("text")
        .style("fill", "var(--text-color)");

    svg.append("text")
        .attr("transform", "translate(" + (width/2) + " ," + (height + margin.top - 10) + ")")
        .style("text-anchor", "middle")
        .style("fill", "var(--text-color)")
        .text("BPM*MIN");

    svg.append("g")
        .call(d3.axisLeft(y))
        .selectAll("text")
        .style("fill", "var(--text-color)");

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left + 10)
        .attr("x",0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("fill", "var(--text-color)")
        .text("薪資 (K)");

    const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("opacity", 0);

    d3.json("US-geo.json").then(function(usMapData) {
        var projection = d3.geoAlbersUsa().translate([width / 2, height / 2]).scale(1000);
        var path = d3.geoPath().projection(projection);

        const mapGroup = svg.append("g").attr("transform", "translate(0," + (height + 80) + ")");

        mapGroup.selectAll("path")
            .data(usMapData.features)
            .enter().append("path")
            .attr("d", path)
            .style("fill", "#2D2D2D")
            .style("stroke", "#444")
            .style("stroke-width", 0.5);

        mapGroup.selectAll(".team")
            .data(Object.keys(teamLocations))
            .enter().append("circle")
            .attr("class", "team")
            .attr("cx", d => projection(teamLocations[d])[0])
            .attr("cy", d => projection(teamLocations[d])[1])
            .attr("r", 7)
            .style("fill", d => teamColors[d])
            .style("stroke", "white")
            .style("stroke-width", 1.5)
            .style("opacity", 0.8)
            .style("cursor", "pointer")
            .on("mouseover", function(event, d) {
                d3.select(this).transition().duration(200).attr("r", 10).style("opacity", 1);
                tooltip.transition().duration(200).style("opacity", .9);
                tooltip.html(`<strong>${d}</strong><br/>點擊選取/取消選取球隊`)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function(d) {
                if (!selectedTeams.includes(d)) {
                    d3.select(this)
                        .transition()
                        .duration(200)
                        .attr("r", 7)
                        .style("opacity", 0.8)
                        .style("stroke", "white")
                        .style("stroke-width", 1.5);
                }
                tooltip.transition().duration(500).style("opacity", 0);
            })
            .on("click", function(event, team) {
                const teamIndex = selectedTeams.indexOf(team);
                if (teamIndex > -1) {
                    selectedTeams.splice(teamIndex, 1);
                    d3.select(this)
                        .style("opacity", 0.8)
                        .attr("r", 7)
                        .style("stroke", "white")
                        .style("stroke-width", 1.5);
                } else {
                    selectedTeams.push(team);
                    d3.select(this)
                        .style("opacity", 1)
                        .attr("r", 10)
                        .style("stroke", "var(--accent-color)")
                        .style("stroke-width", 3);
                }
                
                updateChart(data);
                updateSelectedTeamsDisplay();
                document.dispatchEvent(new CustomEvent('selectedTeamsChanged', { detail: selectedTeams }));
            });
    });

    d3.select("#showAllPlayers").on("click", function() {
        selectedTeams = [];
        selectedPlayers = [];
        selectedPosition = "ALL";
        d3.select("#positionFilter").property("value", "ALL");
        svg.selectAll(".team").style("opacity", 0.8).attr("r", 7).style("stroke", "white").style("stroke-width", 1.5);
        updateChart(data);
        updateSelectedTeamsDisplay();
        document.dispatchEvent(new CustomEvent('playerSelectionChanged', { detail: [] }));
        document.dispatchEvent(new CustomEvent('selectedTeamsChanged', { detail: [] }));
    });

    function setupPositionFilter(rawData) {
        const positions = Array.from(new Set(rawData.map(d => d.Position).filter(Boolean))).sort();
        const select = d3.select("#positionFilter");
        positions.forEach(pos => {
            select.append("option").attr("value", pos).text(pos);
        });

        select.on("change", function() {
            selectedPosition = this.value;
            updateChart(data);
        });
    }

    function getTeamOpacity(d) {
        const hasFilter = selectedTeams.length > 0;
        return hasFilter ? (selectedTeams.includes(d.Team) ? 1 : 0.2) : 0.85;
    }

    function updateChart(plotData) {
        const filteredByPosition = selectedPosition === "ALL"
            ? plotData
            : plotData.filter(d => d.Position === selectedPosition);
        const filteredForStats = selectedTeams.length > 0
            ? filteredByPosition.filter(d => selectedTeams.includes(d.Team))
            : filteredByPosition;

        updateStatsSummary(filteredForStats);

        const dots = svg.selectAll(".dot").data(filteredByPosition, d => d['Player Name']);
        dots.exit().transition().duration(300).attr("r", 0).remove();
        dots.enter().append("circle")
            .attr("class", "dot")
            .attr("cx", d => x(d.totalMinutesBPM))
            .attr("cy", d => y(d.salary))
            .style("fill", d => teamColors[d.Team])
            .style("opacity", d => getTeamOpacity(d))
            .style("stroke", "var(--text-color)")
            .style("stroke-width", 0.5)
            .on("click", handlePlayerClick)
            .on("mouseover", handleMouseOver)
            .on("mouseout", handleMouseOut)
            .transition().duration(300).attr("r", 5);
        dots
            .style("opacity", d => getTeamOpacity(d))
            .on("click", handlePlayerClick)
            .on("mouseover", handleMouseOver)
            .on("mouseout", handleMouseOut);
    }
    
    function handlePlayerClick(event, d) {
        const playerName = d['Player Name'];
        const index = selectedPlayers.indexOf(playerName);
        if (index > -1) selectedPlayers.splice(index, 1);
        else selectedPlayers.push(playerName);
        updateDotStyles();
        document.dispatchEvent(new CustomEvent('playerSelectionChanged', { detail: [...selectedPlayers] }));
    }

    function handleMouseOver(event, d) {
        const isSelected = selectedPlayers.includes(d['Player Name']);
        d3.select(this).transition().duration(200)
            .attr("r", isSelected ? 9 : 8)
            .style("stroke-width", 2)
            .style("stroke", "var(--accent-color)")
            .style("opacity", 1);

        tooltip.transition().duration(200).style("opacity", .95);
        tooltip.html(`<strong>${d['Player Name']}</strong><br/>球隊：${d.Team}<br/>薪資：$${(d.salary / 1000).toFixed(1)}M<br/>BPM*MIN：${d.totalMinutesBPM.toFixed(1)}<br/><span style="color: ${isSelected ? 'var(--accent-color)' : 'var(--muted-text)'}; font-size: 11px;">${isSelected ? '已選取 - 點擊取消' : '點擊選取加入比較'}</span>`)
            .style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 28) + "px");
    }

    function handleMouseOut(event, d) {
        if (!selectedPlayers.includes(d['Player Name'])) {
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 5)
                .style("stroke", "var(--text-color)")
                .style("stroke-width", 0.5)
                .style("opacity", getTeamOpacity(d));
        }
        tooltip.transition().duration(500).style("opacity", 0);
    }

    function updateDotStyles() {
        svg.selectAll(".dot").each(function(d) {
            const isSelected = selectedPlayers.includes(d['Player Name']);
            d3.select(this)
                .style("stroke", isSelected ? "var(--accent-color)" : "var(--text-color)")
                .style("stroke-width", isSelected ? 2 : 0.5)
                .style("opacity", getTeamOpacity(d))
                .attr("r", isSelected ? 7 : 5);
        });
    }

    function updateStatsSummary(filteredData) {
        const totalPlayers = filteredData.length;
        const avgSalary = totalPlayers > 0 ? (d3.mean(filteredData, d => d.salary) / 1000).toFixed(1) + 'M' : '-';
        const maxSalary = totalPlayers > 0 ? (d3.max(filteredData, d => d.salary) / 1000).toFixed(1) + 'M' : '-';
        const avgPerformance = totalPlayers > 0 ? d3.mean(filteredData, d => d.totalMinutesBPM).toFixed(1) : '-';

        d3.select("#total-players").text(totalPlayers);
        d3.select("#avg-salary").text(avgSalary);
        d3.select("#max-salary").text(maxSalary);
        d3.select("#avg-performance").text(avgPerformance);
    }

    function updateSelectedTeamsDisplay() {
        const displayDiv = d3.select("#selected-teams-display");
        if (selectedTeams.length === 0) {
            displayDiv.html('<span style="color: var(--muted-text);">已選擇球隊：無</span>');
        } else {
            const teamsHtml = selectedTeams.map(team => `<span style="display: inline-block; padding: 5px 10px; margin: 3px; background: ${teamColors[team]}; color: ${team === 'BRK' || team === 'SAS' ? 'black' : 'white'}; border-radius: 5px; font-weight: 600; box-shadow: 0 0 8px rgba(244, 180, 0, 0.25);">${team}</span>`).join('');
            displayDiv.html(`<span style="color: var(--muted-text); margin-right: 10px;">已選擇球隊：</span>${teamsHtml}`);
        }
    }

    updateChart(data);
    updateSelectedTeamsDisplay();
});
