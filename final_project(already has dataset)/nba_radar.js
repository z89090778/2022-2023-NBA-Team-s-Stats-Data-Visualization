let steam = [];

document.addEventListener('selectedTeamsChanged', function(e) {
    steam = e.detail;
    initiateD3Chart();
});

function initiateD3Chart() {
    d3.select("#radarChart").selectAll("*").remove();
    d3.csv("nba_2022-23_teams.csv").then(function(data) {
        const features = [
            { key: "rTRB", label: "籃板" },
            { key: "rAST", label: "助攻" },
            { key: "rSTL", label: "抄截" },
            { key: "rBLK", label: "阻攻" },
            { key: "rTOV", label: "失誤" },
            { key: "rPTS", label: "得分" }
        ];
        const filteredData = steam.length > 0 ? data.filter(d => steam.includes(d['Team_ab'])) : data;


        let width = 600, height = 600;
        let svg = d3.select("#radarChart").append("svg")
            .attr("width", width)
            .attr("height", height);

        let radialScale = d3.scaleLinear()
            .domain([0, 30])
            .range([0, 250]);

        let ticks = [0, 5, 10, 15, 20, 25, 30];


        svg.selectAll("circle")
            .data(ticks)
            .join("circle")
            .attr("cx", width / 2)
            .attr("cy", height / 2)
            .attr("fill", "none")
            .attr("stroke", "#444")
            .attr("r", d => radialScale(d));

        svg.selectAll(".ticklabel")
            .data(ticks)
            .join(
                enter => enter.append("text")
                    .attr("class", "ticklabel")
                    .attr("x", width / 2 + 5)
                    .attr("y", d => height / 2 - radialScale(d))
                    .attr("fill", "var(--muted-text)")
                    .attr("font-size", "11px")
                    .text(d => d.toString())
            );

        function angleToCoordinate(angle, value){
            let x = Math.cos(angle) * radialScale(value);
            let y = Math.sin(angle) * radialScale(value);
            return {"x": width / 2 + x, "y": height / 2 - y};
        }

        let featureData = features.map((f, i) => {
            let angle = (Math.PI / 2) + (2 * Math.PI * i / features.length);
            return {
                "name": f.label,
                "key": f.key,
                "angle": angle,
                "line_coord": angleToCoordinate(angle, 30),
                "label_coord": angleToCoordinate(angle, 32)
            };
        });
        // draw axis line
        svg.selectAll("line")
            .data(featureData)
            .join(
                enter => enter.append("line")
                    .attr("x1", width / 2)
                    .attr("y1", height / 2)
                    .attr("x2", d => d.line_coord.x)
                    .attr("y2", d => d.line_coord.y)
                    .attr("stroke", "#555")
            );
        // draw axis label
        svg.selectAll(".axislabel")
            .data(featureData)
            .join(
                enter => enter.append("text")
                    .attr("x", d => d.label_coord.x)
                    .attr("y", d => d.label_coord.y)
                    .attr("fill", "var(--text-color)")
                    .attr("font-size", "12px")
                    .text(d => d.name)
            );
        svg.append("text")
            .attr("x", width/2 )
            .attr("y", 592) 
            .attr("text-anchor", "middle")
            .attr("font-size", "22px") 
            .attr("font-weight", "bold") 
            .attr("fill", "var(--text-color)")
            .text("NBA 球隊基礎數據雷達圖"); 
        function angleToCoordinate(angle, value) {
            let x = Math.cos(angle) * radialScale(value);
            let y = Math.sin(angle) * radialScale(value);
            return {"x": width / 2 + x, "y": height / 2 - y};
        }

        //雷達圖路徑
        let line = d3.line()
            .x(d => d.x)
            .y(d => d.y)
            .curve(d3.curveLinearClosed);

        let colors = ["#E03A3E", "#007A33", "#f5f5f5", "#1D1160",  "#CE1141","#860038", "#00538C",  "#0E2240",  "#C8102E",  "#1D428A",  "#CE1141",  "#002D62","#C8102E","#ffd700", "#5D76A9","#98002E","#00471B","#0C2340","#0C2340","#006BB6","#007AC1","#0077C0","#006BB6","#1D1160","#E03A3E", "#5A2D81", "#C4CED4","#CE1141", "#002B5C", "#002B5C" ]; // 颜色数组

        function getPathCoordinates(data_point) {
            let coordinates = [];
            for (var i = 0; i < features.length; i++) {
                let ft_name = features[i].key;
                let angle = (Math.PI / 2) + (2 * Math.PI * i / features.length);
                coordinates.push(angleToCoordinate(angle, data_point[ft_name]));
            }
            coordinates.push(coordinates[0]); 
            return coordinates;
        }

        d3.selectAll(".radar-tooltip").remove();
        const radarTooltip = d3.select("body").append("div")
            .attr("class", "tooltip radar-tooltip")
            .style("opacity", 0);
        
        filteredData.forEach((team, index) => {
            let path = svg.append("path")
                .datum(getPathCoordinates(team))
                .attr("d", line)
                .attr("stroke-width", 3)
                .attr("stroke", colors[index % colors.length])
                .attr("fill", colors[index % colors.length])
                .attr("stroke-opacity", 1)
                .attr("opacity", 0.45)
                .style("cursor", "pointer");
        
            path.on("mouseover", function(event) {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("opacity", 0.85)
                    .attr("stroke-width", 4);

                const statsHtml = features.map(f => {
                    const value = parseFloat(team[f.key]) || 0;
                    return `<tr><td style="text-align: left;">${f.label}</td><td style="text-align: right; padding-left: 10px;">${value.toFixed(1)}</td></tr>`;
                }).join('');

                radarTooltip.transition().duration(200).style("opacity", .95);
                radarTooltip.html(`
                    <strong style="font-size: 14px;">${team.Team || team.Team_ab}</strong><br/>
                    <table style="margin-top: 8px; font-size: 12px;">${statsHtml}</table>
                `)
                    .style("left", (event.pageX + 12) + "px")
                    .style("top", (event.pageY - 12) + "px");
            });
            // 添加鼠標移出事件
            path.on("mouseout", function() {
                d3.select(this)
                    .transition()
                    .duration(200)
                    .attr("opacity", 0.45)
                    .attr("stroke-width", 3);
                radarTooltip.transition().duration(300).style("opacity", 0);
            });
        });
    });
}

