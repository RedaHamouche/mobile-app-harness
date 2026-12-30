---
name: harness-debug
description: Reproduire et corriger un défaut signalé. Pour une demande de diagnostic seul, rester en lecture seule.
---

# Isoler la cause

Depuis la racine, lis `.agent-harness/workflow.md` et le brief `.agent-harness/briefs/bug.md` s’ils ne sont pas déjà chargés. Les demandes de diagnostic seul s’arrêtent au constat et au test proposé.

1. Ramène le signalement à une entrée, un ordre d’événements et une différence observable. Cherche la première divergence entre l’état attendu et l’état réel.
2. Pour un correctif, fais échouer le test ciblé sur cette divergence. Une erreur de préparation ne reproduit pas le défaut. Si la panne est intermittente, contrôle l’ordre des événements avec la fiche `core10` du routeur.
3. Corrige la cause et rejoue les mêmes entrées, puis le cas voisin qui doit rester inchangé. Rapporte la commande, la différence avant/après et les parties simulées.
