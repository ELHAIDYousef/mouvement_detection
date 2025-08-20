import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Clock,
  Activity,
  Square,
  Eye,
  X,
  Calendar,
  RefreshCw,
  LogOut,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  MovementFilters,
  type FilterState,
} from "@/components/movement-filters";
import { ExportData } from "@/components/export-data";
import { RealTimeAlerts } from "@/components/real-time-alerts";
import { ProtectedRoute } from "@/components/protected-route";
import { ChangePassword } from "@/components/change-password";
import { useAuth } from "@/contexts/auth-context";
import type { Movement, NormalizedMovement } from "@/types/movement";
import { isWithinInterval, parseISO, startOfDay, endOfDay } from "date-fns";
import { toast } from "sonner";

// Fonction pour normaliser les données de l'API
function normalizeMovement(movement: Movement): NormalizedMovement {
  return {
    id: movement.ID,
    timestamp: movement.Horodatage,
    duration: Number.parseFloat(movement["Durée (sec)"]),
    surface: Number.parseInt(movement["Surface détectée (px²)"]),
    imageUrl: `http://localhost:5000/${movement.Capture}`,
  };
}

function DashboardContent() {
  const [movements, setMovements] = useState<NormalizedMovement[]>([]);
  const [filteredMovements, setFilteredMovements] = useState<
    NormalizedMovement[]
  >([]);
  const [selectedMovement, setSelectedMovement] =
    useState<NormalizedMovement | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState<Date>(new Date());
  const tableRef = useRef<HTMLDivElement>(null);
  const previousCountRef = useRef(0);
  const { user, logout } = useAuth();

  // Fonction pour charger les données depuis l'API
  const fetchMovements = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch("http://localhost:5000/api/mouvements", {
        credentials: "include",
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Session expirée. Veuillez vous reconnecter.");
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: Movement[] = await response.json();
      const normalizedData = data
        .map(normalizeMovement)
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );

      // Détecter les nouveaux mouvements pour les notifications
      if (
        normalizedData.length > previousCountRef.current &&
        previousCountRef.current > 0
      ) {
        const newMovements = normalizedData.slice(
          0,
          normalizedData.length - previousCountRef.current
        );

        for (const movement of newMovements) {
          toast.success("Nouveau mouvement détecté", {
            description: `Durée: ${movement.duration}s, Surface: ${movement.surface.toLocaleString()} px²`,
            icon: <Activity className="h-4 w-4" />,
            action: {
              label: "Voir",
              onClick: () => handleViewDetails(movement),
            },
          });
        }
      }

      previousCountRef.current = normalizedData.length;
      setMovements(normalizedData);
      setLastFetchTime(new Date());
      setIsLoading(false);
    } catch (err) {
      console.error("Erreur lors du chargement des mouvements:", err);
      setError(
        `Erreur de connexion: ${err instanceof Error ? err.message : "Erreur inconnue"}`
      );
      setIsLoading(false);

      toast.error("Erreur de connexion", {
        description: "Impossible de charger les données depuis l'API",
      });
    }
  }, []);

  // Charger les données au démarrage et mettre en place un polling
  useEffect(() => {
    fetchMovements();

    // Polling toutes les 5 secondes pour détecter de nouveaux mouvements
    const interval = setInterval(() => {
      fetchMovements();
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchMovements]);

  // Appliquer les filtres
  useEffect(() => {
    let filtered = [...movements];

    // Filtre par date
    if (filters.dateFrom || filters.dateTo) {
      filtered = filtered.filter((movement) => {
        const movementDate = parseISO(movement.timestamp.replace(" ", "T"));

        if (filters.dateFrom && filters.dateTo) {
          return isWithinInterval(movementDate, {
            start: startOfDay(filters.dateFrom),
            end: endOfDay(filters.dateTo),
          });
        }
        if (filters.dateFrom) {
          return movementDate >= startOfDay(filters.dateFrom);
        }
        if (filters.dateTo) {
          return movementDate <= endOfDay(filters.dateTo);
        }

        return true;
      });
    }

    // Filtre par durée
    if (filters.minDuration !== undefined) {
      filtered = filtered.filter(
        (movement) => movement.duration >= (filters.minDuration ?? 0)
      );
    }
    if (filters.maxDuration !== undefined) {
      filtered = filtered.filter(
        (movement) =>
          movement.duration <= (filters.maxDuration ?? Number.MAX_VALUE)
      );
    }

    // Filtre par surface
    if (filters.minSurface !== undefined) {
      filtered = filtered.filter(
        (movement) => movement.surface >= (filters.minSurface ?? 0)
      );
    }
    if (filters.maxSurface !== undefined) {
      filtered = filtered.filter(
        (movement) =>
          movement.surface <= (filters.maxSurface ?? Number.MAX_VALUE)
      );
    }

    setFilteredMovements(filtered);
  }, [movements, filters]);

  const handleViewDetails = (movement: NormalizedMovement) => {
    setSelectedMovement(movement);
    setIsModalOpen(true);
  };

  const getSurfaceBadgeVariant = (surface: number) => {
    if (surface < 1000) return "secondary";
    if (surface < 2000) return "default";
    return "destructive";
  };

  const getDurationBadgeVariant = (duration: number) => {
    if (duration < 2) return "secondary";
    if (duration < 4) return "default";
    return "destructive";
  };

  const handleRefresh = () => {
    setIsLoading(true);
    fetchMovements();
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Alertes en temps réel */}
        <RealTimeAlerts
          movements={movements}
          onNewMovement={handleViewDetails}
        />

        {/* En-tête */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-600 rounded-lg">
                <Activity className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Détection de Mouvements</h1>
                <p className="text-muted-foreground mt-1">
                  Surveillance en temps réel des mouvements détectés
                  {!isLoading && (
                    <span className="text-xs ml-2">
                      • Dernière mise à jour:{" "}
                      {lastFetchTime.toLocaleTimeString("fr-FR")}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Informations utilisateur */}
              <div className="flex items-center gap-2 px-3 py-1 bg-muted/50 rounded-lg">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{user}</span>
              </div>

              <ChangePassword />

              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
                className="gap-2"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                />
                {isLoading ? "Chargement..." : "Actualiser"}
              </Button>

              <ExportData movements={filteredMovements} tableRef={tableRef} />
              <ThemeToggle />

              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Déconnexion
              </Button>
            </div>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-destructive font-medium">⚠️ {error}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Vérifiez que votre backend est démarré sur http://localhost:5000
              </p>
            </div>
          )}

          {/* Statistiques rapides */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total des détections
                  </p>
                  <p className="text-2xl font-bold">
                    {isLoading ? "..." : filteredMovements.length}
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <div className="flex items-center gap-3">
                <Square className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Surface moyenne
                  </p>
                  <p className="text-2xl font-bold">
                    {isLoading
                      ? "..."
                      : filteredMovements.length > 0
                        ? Math.round(
                            filteredMovements.reduce(
                              (acc, m) => acc + m.surface,
                              0
                            ) / filteredMovements.length
                          )
                        : 0}{" "}
                    px²
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-orange-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Durée moyenne</p>
                  <p className="text-2xl font-bold">
                    {isLoading
                      ? "..."
                      : filteredMovements.length > 0
                        ? (
                            filteredMovements.reduce(
                              (acc, m) => acc + m.duration,
                              0
                            ) / filteredMovements.length
                          ).toFixed(1)
                        : 0}
                    s
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filtres */}
        <div className="mb-6">
          <MovementFilters filters={filters} onFiltersChange={setFilters} />
        </div>

        {/* Tableau des mouvements */}
        <div
          className="bg-card rounded-lg shadow-sm border overflow-hidden"
          ref={tableRef}
        >
          <div className="p-6 border-b">
            <h2 className="text-xl font-semibold">Mouvements Détectés</h2>
            <p className="text-muted-foreground mt-1">
              {isLoading
                ? "Chargement des données..."
                : filteredMovements.length === movements.length
                  ? `Liste de tous les ${movements.length} mouvements détectés`
                  : `${filteredMovements.length} mouvements filtrés sur ${movements.length} au total`}
            </p>
          </div>

          <Table>
            <TableCaption>
              {isLoading
                ? "Chargement des mouvements..."
                : filteredMovements.length === 0
                  ? error
                    ? "Erreur de chargement des données"
                    : "Aucun mouvement ne correspond aux critères de filtrage"
                  : `Liste des ${filteredMovements.length} mouvements`}
            </TableCaption>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold">Horodatage</TableHead>
                <TableHead className="font-semibold">Durée</TableHead>
                <TableHead className="font-semibold">
                  Surface Détectée
                </TableHead>
                <TableHead className="font-semibold text-center">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading
                ? // Skeleton de chargement
                  Array.from({ length: 3 }).map((_, index) => (
                    <TableRow key={`skeleton-${index}`}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div className="h-4 bg-muted animate-pulse rounded w-32" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="h-6 bg-muted animate-pulse rounded w-12" />
                      </TableCell>
                      <TableCell>
                        <div className="h-6 bg-muted animate-pulse rounded w-20" />
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="h-8 bg-muted animate-pulse rounded w-24 mx-auto" />
                      </TableCell>
                    </TableRow>
                  ))
                : filteredMovements.map((movement) => (
                    <TableRow
                      key={movement.id}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {movement.timestamp}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={getDurationBadgeVariant(movement.duration)}
                          className="font-mono"
                        >
                          {movement.duration}s
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={getSurfaceBadgeVariant(movement.surface)}
                          className="font-mono"
                        >
                          {movement.surface.toLocaleString()} px²
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(movement)}
                          className="gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          Voir détails
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>
        </div>

        {/* Modal de détails */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <div className="flex items-center justify-between">
                <DialogTitle className="text-xl font-bold">
                  Détails du Mouvement
                </DialogTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsModalOpen(false)}
                  className="h-6 w-6"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </DialogHeader>

            {selectedMovement && (
              <div className="space-y-6">
                {/* Informations du mouvement */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        ID du Mouvement
                      </label>
                      <p className="text-lg font-mono font-bold">
                        {selectedMovement.id}
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Horodatage
                      </label>
                      <p className="text-lg font-medium">
                        {selectedMovement.timestamp}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Durée
                      </label>
                      <p className="text-lg font-bold text-blue-600">
                        {selectedMovement.duration} secondes
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Surface Détectée
                      </label>
                      <p className="text-lg font-bold text-green-600">
                        {selectedMovement.surface.toLocaleString()} pixels²
                      </p>
                    </div>
                  </div>
                </div>

                {/* Image capturée */}
                <div>
                  <label className="text-sm font-medium text-muted-foreground mb-3 block">
                    Image Capturée
                  </label>
                  <div className="rounded-lg overflow-hidden border bg-muted/20 flex items-center justify-center min-h-[300px] max-h-[400px]">
                    <img
                      src={selectedMovement.imageUrl}
                      alt={`Mouvement ${selectedMovement.id}`}
                      className="max-w-full max-h-full object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src =
                          "https://via.placeholder.com/400x300?text=Image+non+disponible";
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Capture automatique au moment de la détection
                  </p>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Fermer
                  </Button>
                  <Button
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => {
                      const link = document.createElement("a");
                      link.href = selectedMovement.imageUrl;
                      link.download = `mouvement_${selectedMovement.id}.jpg`;
                      link.click();
                    }}
                  >
                    Télécharger l'image
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function App() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}

export default App;
