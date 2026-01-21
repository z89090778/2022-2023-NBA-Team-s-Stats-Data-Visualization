let selectedTeamForAnalysis = null;
let teamData = null;
let playerData = null;

document.addEventListener('selectedTeamsChanged', function(e) {
    const teams = e.detail;
    selectedTeamForAnalysis = (teams.length === 1 && !teams.includes("ALL PLAYERS")) ? teams[0] : null;
    updateTeamPlayerAnalysis();
});

Promise.all([
    d3.csv("nba_2022-23_teams.csv"),
    d3.csv("nba_2022-23_player_salary.csv")
]).then(function([teams, players]) {
    teamData = teams;
    playerData = players;
    playerData.forEach(d => {
        d.salary = +d.Salary / 1000;
        d.PTS = parseFloat(d.PTS) || 0;
        d.TRB = parseFloat(d.TRB) || 0;
        d.AST = parseFloat(d.AST) || 0;
        d.STL = parseFloat(d.STL) || 0;
        d.BLK = parseFloat(d.BLK) || 0;
    });
    clearTeamPlayerAnalysis();
});

function updateTeamPlayerAnalysis() {
    const container = d3.select("#team-player-analysis");
    container.selectAll("*").remove();

    if (!selectedTeamForAnalysis || !teamData || !playerData) {
        clearTeamPlayerAnalysis();
        return;
    }
    
    const team = teamData.find(d => d.Team_ab === selectedTeamForAnalysis);
    const teamPlayers = playerData.filter(d => d.Team === selectedTeamForAnalysis);

    if (!team || teamPlayers.length === 0) {
        container.append("div").style("text-align", "center").style("padding", "50px")
            .style("color", "#999").text("No player data for this team.");
        return;
    }
    
    container.append("h2").text(`${team.Team} - Team & Player Performance Analysis`);
    const cardsContainer = container.append("div").attr("class", "dashboard");
    
    createTeamStatsCard(cardsContainer, team);
    createTopPlayersCard(cardsContainer, teamPlayers);
    createTeamPlayerComparison(container, team, teamPlayers);
    createPlayerDistributionChart(container, teamPlayers);
}

function createTeamStatsCard(container, team) {
    const card = container.append("div").attr("class", "chart-card");
    card.append("h3").text("Team Performance");
    
    const stats = [
        { label: "Win Rate", value: (parseFloat(team.WIN) * 100).toFixed(1) + "%" },
        { label: "Avg Points", value: parseFloat(team.PTS).toFixed(1) },
        { label: "Avg Rebounds", value: parseFloat(team.TRB).toFixed(1) },
        { label: "Avg Assists", value: parseFloat(team.AST).toFixed(1) }
    ];
    
    const statsGrid = card.append("div").style("display", "grid").style("grid-template-columns", "1fr 1fr").style("gap", "10px");
    stats.forEach(stat => {
        const statItem = statsGrid.append("div").attr("class", "stat-item");
        statItem.append("h4").text(stat.label);
        statItem.append("div").attr("class", "value").text(stat.value);
    });
}

function createTopPlayersCard(container, teamPlayers) {
    const card = container.append("div").attr("class", "chart-card");
    card.append("h3").text("Top Players by Points");
    
    const topPlayers = teamPlayers.sort((a, b) => b.PTS - a.PTS).slice(0, 5);
    topPlayers.forEach((player, i) => {
        const playerItem = card.append("div").style("padding", "10px").style("border-bottom", "1px solid var(--border-color)");
        playerItem.append("div").style("font-weight", "bold").text(`${i + 1}. ${player['Player Name']}`);
        playerItem.append("div").style("font-size", "0.9em").style("color", "#AAA")
            .html(`PTS: ${player.PTS.toFixed(1)} | TRB: ${player.TRB.toFixed(1)} | AST: ${player.AST.toFixed(1)}`);
    });
}

function createTeamPlayerComparison(container, team, teamPlayers) {
    const card = container.append("div").attr("class", "chart-card").style("grid-column", "1 / -1");
    card.append("h3").text("Team vs. Average Player Performance");
    
    const width = 800, height = 400, margin = { top: 30, right: 30, bottom: 80, left: 80 };
    const svg = card.append("svg").attr("width", width).attr("height", height);
    const chartGroup = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    
    const categories = ['Points', 'Rebounds', 'Assists', 'Steals', 'Blocks'];
    const teamValues = [team.PTS, team.TRB, team.AST, team.STL, team.BLK].map(parseFloat);
    const playerAvgValues = categories.map((c, i) => d3.mean(teamPlayers, d => d[Object.keys(d)[Object.keys(d).indexOf(c.slice(0, 3).toUpperCase())]]));

    const xScale = d3.scaleBand().domain(categories).range([0, width - margin.left - margin.right]).padding(0.3);
    const yScale = d3.scaleLinear().domain([0, d3.max([...teamValues, ...playerAvgValues]) * 1.1]).range([height - margin.top - margin.bottom, 0]);

    chartGroup.selectAll(".team-bar").data(categories).enter().append("rect")
        .attr("x", d => xScale(d)).attr("y", (d,i) => yScale(teamValues[i]))
        .attr("width", xScale.bandwidth() / 2).attr("height", (d,i) => height - margin.top - margin.bottom - yScale(teamValues[i]))
        .attr("fill", "var(--accent-color)");

    chartGroup.selectAll(".player-bar").data(categories).enter().append("rect")
        .attr("x", d => xScale(d) + xScale.bandwidth() / 2).attr("y", (d,i) => yScale(playerAvgValues[i]))
        .attr("width", xScale.bandwidth() / 2).attr("height", (d,i) => height - margin.top - margin.bottom - yScale(playerAvgValues[i]))
        .attr("fill", "#FFF");

    chartGroup.append("g").attr("transform", `translate(0, ${height - margin.top - margin.bottom})`).call(d3.axisBottom(xScale)).selectAll("text").style("fill", "var(--text-color)");
    chartGroup.append("g").call(d3.axisLeft(yScale)).selectAll("text").style("fill", "var(--text-color)");
}

function createPlayerDistributionChart(container, teamPlayers) {
    const card = container.append("div").attr("class", "chart-card").style("grid-column", "1 / -1");
    card.append("h3").text("Player Performance Distribution (Points vs. Efficiency)");
    
    const width = 800, height = 400, margin = { top: 30, right: 30, bottom: 60, left: 60 };
    const svg = card.append("svg").attr("width", width).attr("height", height);
    const chartGroup = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    
    teamPlayers.forEach(d => d.efficiency = d.PTS + d.TRB + d.AST);
    
    const xScale = d3.scaleLinear().domain([0, d3.max(teamPlayers, d => d.PTS) * 1.1]).range([0, width - margin.left - margin.right]);
    const yScale = d3.scaleLinear().domain([0, d3.max(teamPlayers, d => d.efficiency) * 1.1]).range([height - margin.top - margin.bottom, 0]);
    
    chartGroup.selectAll(".player-dot").data(teamPlayers).enter().append("circle")
        .attr("cx", d => xScale(d.PTS)).attr("cy", d => yScale(d.efficiency)).attr("r", 6)
        .attr("fill", "var(--accent-color)").attr("opacity", 0.7);

    chartGroup.append("g").attr("transform", `translate(0, ${height - margin.top - margin.bottom})`).call(d3.axisBottom(xScale)).selectAll("text").style("fill", "var(--text-color)");
    chartGroup.append("g").call(d3.axisLeft(yScale)).selectAll("text").style("fill", "var(--text-color)");
}

function clearTeamPlayerAnalysis() {
    d3.select("#team-player-analysis").selectAll("*").remove();
    d3.select("#team-player-analysis").append("div")
        .style("text-align", "center").style("padding", "50px").style("color", "#999")
        .html("<p style='font-size: 18px;'>Select a single team to see the Team and Player Performance Analysis</p>");
}