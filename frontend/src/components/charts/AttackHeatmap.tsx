import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { MitreTactic } from '../../types';

interface AttackHeatmapProps {
  tactics: MitreTactic[];
}

const tacticColors = (coverage: number) => {
  if (coverage >= 80) return 'var(--color-green-500)';
  if (coverage >= 60) return 'var(--color-green-500)';
  if (coverage >= 40) return 'var(--color-yellow-500)';
  if (coverage >= 20) return 'var(--color-yellow-500)';
  return 'var(--color-red-500)';
};

export default function AttackHeatmap({ tactics }: AttackHeatmapProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !tactics.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 30, right: 20, bottom: 80, left: 20 };
    const width = svgRef.current.clientWidth - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const g = svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .domain(tactics.map(t => t.shortname))
      .range([0, width])
      .padding(0.15);

    const y = d3.scaleLinear()
      .domain([0, 100])
      .range([height, 0]);

    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x).tickFormat(d => {
        const tactic = tactics.find(t => t.shortname === d);
        const words = (tactic?.name || d).split(' ');
        return words.length > 2 ? words.slice(0, 2).join(' ') + '..' : tactic?.name || String(d);
      }))
      .selectAll('text')
      .attr('transform', 'rotate(-40)')
      .style('text-anchor', 'end')
      .style('fill', 'var(--text-dark-400)')
      .style('font-size', '10px');

    g.selectAll('.domain').remove();
    g.selectAll('.tick line').remove();

    const cells = g.selectAll('.cell')
      .data(tactics)
      .enter()
      .append('g')
      .attr('class', 'cell');

    cells.append('rect')
      .attr('x', d => x(d.shortname) || 0)
      .attr('y', d => y(d.coverage_pct))
      .attr('width', x.bandwidth())
      .attr('height', d => height - y(d.coverage_pct))
      .attr('rx', 4)
      .attr('fill', d => tacticColors(d.coverage_pct))
      .attr('opacity', 0.9)
      .on('mouseover', function () {
        d3.select(this).attr('opacity', 1).attr('stroke', 'var(--color-page-text)').attr('stroke-width', 2);
      })
      .on('mouseout', function () {
        d3.select(this).attr('opacity', 0.9).attr('stroke', 'none');
      });

    cells.append('text')
      .attr('x', d => (x(d.shortname) || 0) + x.bandwidth() / 2)
      .attr('y', d => y(d.coverage_pct) - 8)
      .attr('text-anchor', 'middle')
      .style('fill', 'var(--color-page-text)')
      .style('font-size', '11px')
      .style('font-weight', '600')
      .text(d => `${d.coverage_pct}%`);

    cells.append('title')
      .text(d => `${d.name}\nCoverage: ${d.coverage_pct}%\n${d.covered_count}/${d.technique_count} techniques`);

  }, [tactics]);

  return (
    <div className="bg-dark-900 border border-dark-700 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-dark-400">MITRE ATT&CK Coverage by Tactic</h3>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500"></span> 0-20%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-orange-500"></span> 20-40%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-500"></span> 40-60%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-lime-500"></span> 60-80%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500"></span> 80-100%</span>
        </div>
      </div>
      <svg ref={svgRef} className="w-full"></svg>
    </div>
  );
}
