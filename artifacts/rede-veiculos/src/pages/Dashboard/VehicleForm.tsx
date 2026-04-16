import React, { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { Save, ArrowLeft, X, Upload } from "lucide-react";
import {
  useCreateVehicle,
  useUpdateVehicle,
  useGetVehicle,
  useListBrands,
  useListModels,
  uploadVehicleImage,
} from "@workspace/api-client-react";
import { Button, Input, Select, Label, Card } from "@/components/ui";
import { Combobox, type ComboboxOption } from "@/components/Combobox";
import { useToast } from "@/hooks/use-toast";
import { getAuthHeaders, getAuthToken } from "@/lib/auth";

const FUEL_TYPES = ["Gasolina", "Flex", "Etanol", "Diesel", "Elétrico", "Híbrido"];
const TRANSMISSIONS = ["Automático", "Manual", "CVT"];
const STATES = ["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"];

async function createBrand(name: string): Promise<ComboboxOption> {
  const token = getAuthToken();
  const res = await fetch("/api/brands", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ name }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Erro ao criar marca");
  return json as ComboboxOption;
}

async function createModel(brandId: string, name: string): Promise<ComboboxOption> {
  const token = getAuthToken();
  const res = await fetch(`/api/brands/${brandId}/models`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify({ name }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Erro ao criar modelo");
  return json as ComboboxOption;
}

export default function VehicleForm() {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    brand_id: "", model_id: "", title: "", version: "", year_manufacture: "", year_model: "",
    price: "", mileage: "", fuel_type: "Gasolina", transmission: "Automático",
    color: "", doors: "4", plate_final: "", description: "", city: "", state: "SP",
    status: "ativo", whatsapp: "", is_featured: false,
  });

  const [brandInput, setBrandInput] = useState("");
  const [modelInput, setModelInput] = useState("");
  const [localImages, setLocalImages] = useState<{ file: File; preview: string }[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const { data: brands } = useListBrands();
  const { data: modelsRaw, refetch: refetchModels } = useListModels(form.brand_id, {
    query: { enabled: !!form.brand_id }
  });

  const brandOptions: ComboboxOption[] = (brands || []).map(b => ({ id: b.id, name: b.name }));
  const modelOptions: ComboboxOption[] = (modelsRaw || []).map(m => ({ id: m.id, name: m.name }));

  const { data: vehicleData } = useGetVehicle(id || "", {
    request: getAuthHeaders(),
    query: { enabled: isEditing }
  });

  useEffect(() => {
    if (isEditing && vehicleData) {
      setForm({
        brand_id: vehicleData.brand_id || "",
        model_id: vehicleData.model_id || "",
        title: vehicleData.title || "",
        version: vehicleData.version || "",
        year_manufacture: String(vehicleData.year_manufacture || ""),
        year_model: String(vehicleData.year_model || ""),
        price: String(vehicleData.price || ""),
        mileage: String(vehicleData.mileage || ""),
        fuel_type: vehicleData.fuel_type || "Gasolina",
        transmission: vehicleData.transmission || "Automático",
        color: vehicleData.color || "",
        doors: String(vehicleData.doors || "4"),
        plate_final: vehicleData.plate_final || "",
        description: vehicleData.description || "",
        city: vehicleData.city || "",
        state: vehicleData.state || "SP",
        status: vehicleData.status || "ativo",
        whatsapp: vehicleData.whatsapp || "",
        is_featured: vehicleData.is_featured || false,
      });
      setBrandInput(vehicleData.brand_name || "");
      setModelInput(vehicleData.model_name || "");
    }
  }, [isEditing, vehicleData]);

  const { mutateAsync: createVehicle, isPending: creating } = useCreateVehicle({ request: getAuthHeaders() });
  const { mutateAsync: updateVehicle, isPending: updating } = useUpdateVehicle({ request: getAuthHeaders() });
  const isPending = creating || updating || uploadingImages;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newImages = files.map(file => ({ file, preview: URL.createObjectURL(file) }));
    setLocalImages(prev => [...prev, ...newImages]);
    e.target.value = "";
  };

  const removeLocalImage = (idx: number) => {
    setLocalImages(prev => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleAddBrand = async (name: string): Promise<ComboboxOption> => {
    const brand = await createBrand(name);
    toast({ title: `Marca "${brand.name}" registrada!` });
    return brand;
  };

  const handleAddModel = async (name: string): Promise<ComboboxOption> => {
    if (!form.brand_id) throw new Error("Selecione a marca antes de adicionar o modelo");
    const model = await createModel(form.brand_id, name);
    toast({ title: `Modelo "${model.name}" registrado!` });
    await refetchModels();
    return model;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.brand_id) {
      toast({ title: "Selecione ou adicione uma marca", variant: "destructive" });
      return;
    }
    if (!form.model_id) {
      toast({ title: "Selecione ou adicione um modelo", variant: "destructive" });
      return;
    }

    try {
      const payload = {
        ...form,
        year_manufacture: Number(form.year_manufacture),
        year_model: Number(form.year_model),
        price: Number(form.price),
        mileage: form.mileage ? Number(form.mileage) : undefined,
        doors: Number(form.doors),
      };

      let savedId = id;

      if (isEditing) {
        await updateVehicle({ id: id!, data: payload });
        toast({ title: "Veículo atualizado!" });
      } else {
        const created = await createVehicle({ data: payload });
        savedId = created.id;
        toast({ title: "Veículo cadastrado!" });
      }

      if (localImages.length > 0 && savedId) {
        setUploadingImages(true);
        const authInit = getAuthHeaders();
        for (const img of localImages) {
          try {
            await uploadVehicleImage({ file: img.file, vehicle_id: savedId }, authInit);
          } catch {
            toast({ title: "Aviso", description: "Uma ou mais imagens não foram enviadas.", variant: "destructive" });
          }
        }
        setUploadingImages(false);
      }

      setLocation("/dashboard/veiculos");
    } catch (err: any) {
      setUploadingImages(false);
      toast({ title: "Erro ao salvar veículo", description: err.message || "Tente novamente.", variant: "destructive" });
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => window.history.back()}><ArrowLeft className="w-5 h-5" /></Button>
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold">{isEditing ? "Editar Veículo" : "Novo Veículo"}</h1>
          <p className="text-muted-foreground mt-1">Preencha os detalhes do anúncio.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 md:p-8 space-y-6">
          <h2 className="text-lg font-bold border-b border-white/10 pb-4">Informações Básicas</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Marca *</Label>
              <Combobox
                options={brandOptions}
                selectedId={form.brand_id}
                inputValue={brandInput}
                onInputChange={v => {
                  setBrandInput(v);
                  const match = brandOptions.find(b => b.name.toLowerCase() === v.toLowerCase());
                  if (!match) {
                    setForm(f => ({ ...f, brand_id: "", model_id: "" }));
                    setModelInput("");
                  }
                }}
                onSelect={opt => {
                  setForm(f => ({ ...f, brand_id: opt.id, model_id: "" }));
                  setBrandInput(opt.name);
                  setModelInput("");
                }}
                onAddNew={handleAddBrand}
                placeholder="Ex: Volkswagen, BMW..."
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Modelo *</Label>
              <Combobox
                options={modelOptions}
                selectedId={form.model_id}
                inputValue={modelInput}
                onInputChange={v => {
                  setModelInput(v);
                  const match = modelOptions.find(m => m.name.toLowerCase() === v.toLowerCase());
                  if (!match) setForm(f => ({ ...f, model_id: "" }));
                }}
                onSelect={opt => {
                  setForm(f => ({ ...f, model_id: opt.id }));
                  setModelInput(opt.name);
                }}
                onAddNew={handleAddModel}
                placeholder="Ex: Gol, Série 3..."
                disabled={!form.brand_id}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Título do Anúncio *</Label>
            <Input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Ex: Porsche 911 Carrera S 3.0 PDK" />
          </div>

          <div className="space-y-2">
            <Label>Versão / Motorização</Label>
            <Input value={form.version} onChange={e => setForm({ ...form, version: e.target.value })} placeholder="Ex: S 3.0 24V H6 GASOLINA PDK" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label>Preço (R$) *</Label>
              <Input type="number" required min={0} value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="985000" />
            </div>
            <div className="space-y-2">
              <Label>Ano Fabricação *</Label>
              <Input type="number" required min={1960} max={new Date().getFullYear() + 1} value={form.year_manufacture} onChange={e => setForm({ ...form, year_manufacture: e.target.value })} placeholder="2023" />
            </div>
            <div className="space-y-2">
              <Label>Ano Modelo *</Label>
              <Input type="number" required min={1960} max={new Date().getFullYear() + 2} value={form.year_model} onChange={e => setForm({ ...form, year_model: e.target.value })} placeholder="2024" />
            </div>
          </div>
        </Card>

        <Card className="p-6 md:p-8 space-y-6">
          <h2 className="text-lg font-bold border-b border-white/10 pb-4">Especificações</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label>Quilometragem</Label>
              <Input type="number" min={0} value={form.mileage} onChange={e => setForm({ ...form, mileage: e.target.value })} placeholder="12500" />
            </div>
            <div className="space-y-2">
              <Label>Combustível</Label>
              <Select value={form.fuel_type} onChange={e => setForm({ ...form, fuel_type: e.target.value })}>
                {FUEL_TYPES.map(o => <option key={o} value={o}>{o}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Câmbio</Label>
              <Select value={form.transmission} onChange={e => setForm({ ...form, transmission: e.target.value })}>
                {TRANSMISSIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Cor</Label>
              <Input value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} placeholder="Preto" />
            </div>
            <div className="space-y-2">
              <Label>Portas</Label>
              <Select value={form.doors} onChange={e => setForm({ ...form, doors: e.target.value })}>
                {["2", "3", "4", "5"].map(o => <option key={o} value={o}>{o}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Final da Placa</Label>
              <Input maxLength={1} value={form.plate_final} onChange={e => setForm({ ...form, plate_final: e.target.value })} placeholder="9" />
            </div>
            <div className="space-y-2">
              <Label>Cidade *</Label>
              <Input required value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} placeholder="São Paulo" />
            </div>
            <div className="space-y-2">
              <Label>Estado *</Label>
              <Select required value={form.state} onChange={e => setForm({ ...form, state: e.target.value })}>
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
                <option value="vendido">Vendido</option>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>WhatsApp para este veículo</Label>
            <Input value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} placeholder="11987654321 (somente números)" />
            <p className="text-xs text-muted-foreground">Deixe vazio para usar o WhatsApp do seu perfil.</p>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <input
              type="checkbox"
              id="is_featured"
              checked={form.is_featured}
              onChange={e => setForm({ ...form, is_featured: e.target.checked })}
              className="w-4 h-4 accent-primary cursor-pointer"
            />
            <label htmlFor="is_featured" className="text-sm font-medium cursor-pointer select-none">
              Destacar na página inicial
            </label>
          </div>
        </Card>

        <Card className="p-6 md:p-8 space-y-6">
          <h2 className="text-lg font-bold border-b border-white/10 pb-4">Descrição e Fotos</h2>
          <div className="space-y-2">
            <Label>Descrição Detalhada</Label>
            <textarea
              className="flex w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground min-h-[140px] resize-y focus-visible:ring-2 focus-visible:ring-primary outline-none"
              placeholder="Descreva o veículo: estado de conservação, revisões, acessórios, diferenciais..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="space-y-4">
            <Label>Fotos do Veículo</Label>
            <div
              className="border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center bg-white/[0.02] cursor-pointer hover:bg-white/5 hover:border-primary/30 transition-all"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-10 h-10 text-muted-foreground mb-3" />
              <p className="font-medium">Clique para adicionar fotos</p>
              <p className="text-sm text-muted-foreground mt-1">JPG, PNG, WEBP — até 10MB por imagem</p>
              <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
            </div>

            {localImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {localImages.map((img, idx) => (
                  <div key={idx} className="relative aspect-[4/3] rounded-xl overflow-hidden bg-black group">
                    <img src={img.preview} alt="" className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <div className="absolute bottom-0 left-0 right-0 bg-primary/80 text-center text-[10px] font-bold py-1 text-white uppercase tracking-wider">Capa</div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeLocalImage(idx)}
                      className="absolute top-2 right-2 w-7 h-7 bg-black/70 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => setLocation("/dashboard/veiculos")}>Cancelar</Button>
          <Button type="submit" size="lg" isLoading={isPending}>
            <Save className="w-5 h-5 mr-2" />
            {uploadingImages ? "Enviando fotos..." : "Salvar Veículo"}
          </Button>
        </div>
      </form>
    </div>
  );
}
