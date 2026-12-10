---
layout: phaws
title: Percentages Skills
---

# Percentages

<div class="instructions" markdown=1>
{% include qguides/number/percentages.html %}
</div>

<section class="revision-container" aria-labelledby="revision-heading">
    <header class="revision-header">
        <h2 id="revision-heading">Percentages Practice</h2>
        <p><strong>Instructions:</strong> Practice random questions below. Click "Check Answer" to see if you are correct. If you need help, the solution will be revealed after your attempt.</p>
        <p>Only enter the numerical part of the answers</p>
    </header>

    <!-- The JS will inject questions here -->
    <div id="revision-questions-container"></div>

    <footer class="revision-footer" style="margin-top: 20px;">
        <button type="button" onclick="window.location.reload()" class="btn">Generate New Set of Questions</button>
    </footer>
</section>


<!-- Required Libraries 
<script src="https://unpkg.com/mathlive"></script> 
<script src="https://unpkg.com/@cortex-js/compute-engine"></script> -->

<!-- Load the Solving generators and the Core Logic -->
<script src="{{ '/assets/js/skills/percentages.js' | relative_url }}"></script>
<script src="{{ '/assets/js/algebra-revision-core.js' | relative_url }}"></script>

<script>
    document.addEventListener('DOMContentLoaded', () => {
        if (window.initAlgebraRevisionTest && window.percentageGenerators) {
            window.initAlgebraRevisionTest([
                { generator: window.percentageGenerators.of, count: 3 },
                { generator: window.percentageGenerators.inc, count: 2 },
                { generator: window.percentageGenerators.dec, count: 2 },
                { generator: window.percentageGenerators.as, count: 3 }
            ]);
        }
    });
</script>
