import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/table_hotspot.dart';
import '../theme/eq_colors.dart';

Future<void> showReservationSheet(
  BuildContext context, {
  required TableHotspot table,
}) {
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (context) => ReservationFormSheet(table: table),
  );
}

class ReservationFormSheet extends StatefulWidget {
  const ReservationFormSheet({super.key, required this.table});

  final TableHotspot table;

  @override
  State<ReservationFormSheet> createState() => _ReservationFormSheetState();
}

class _ReservationFormSheetState extends State<ReservationFormSheet> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _notesController = TextEditingController();

  late int _guests;
  DateTime _date = DateTime.now().add(const Duration(days: 1));
  TimeOfDay _time = const TimeOfDay(hour: 19, minute: 30);
  bool _submitting = false;

  @override
  void initState() {
    super.initState();
    _guests = widget.table.seats.clamp(1, 12);
  }

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _date,
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 90)),
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: const ColorScheme.dark(
              primary: EqColors.primaryAccent,
              surface: EqColors.surface,
              onSurface: EqColors.textPrimary,
            ),
          ),
          child: child!,
        );
      },
    );
    if (picked != null) setState(() => _date = picked);
  }

  Future<void> _pickTime() async {
    final picked = await showTimePicker(
      context: context,
      initialTime: _time,
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: const ColorScheme.dark(
              primary: EqColors.primaryAccent,
              surface: EqColors.surface,
              onSurface: EqColors.textPrimary,
            ),
          ),
          child: child!,
        );
      },
    );
    if (picked != null) setState(() => _time = picked);
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _submitting = true);
    await Future<void>.delayed(const Duration(milliseconds: 600));
    if (!mounted) return;
    Navigator.of(context).pop();
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: EqColors.surface,
        behavior: SnackBarBehavior.floating,
        content: Text(
          '${widget.table.label} reserved for $_guests · '
          '${_date.day}/${_date.month} ${_time.format(context)}',
          style: GoogleFonts.poppins(color: EqColors.textPrimary),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final bottom = MediaQuery.viewInsetsOf(context).bottom;

    return Padding(
      padding: EdgeInsets.only(bottom: bottom),
      child: ClipRRect(
        borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 16, sigmaY: 16),
          child: Container(
            constraints: BoxConstraints(
              maxHeight: MediaQuery.sizeOf(context).height * 0.88,
            ),
            decoration: const BoxDecoration(
              color: Color(0xF2131315),
              border: Border(
                top: BorderSide(color: EqColors.glassBorder),
              ),
            ),
            child: SafeArea(
              top: false,
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Center(
                        child: Container(
                          width: 40,
                          height: 4,
                          decoration: BoxDecoration(
                            color: EqColors.glassBorder,
                            borderRadius: BorderRadius.circular(99),
                          ),
                        ),
                      ),
                      const SizedBox(height: 20),
                      Text(
                        'Reserve Table',
                        style: GoogleFonts.playfairDisplay(
                          fontSize: 28,
                          fontWeight: FontWeight.bold,
                          color: EqColors.textPrimary,
                          letterSpacing: -0.6,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        widget.table.label.toUpperCase(),
                        style: GoogleFonts.poppins(
                          fontSize: 12,
                          fontWeight: FontWeight.w500,
                          letterSpacing: 0.8,
                          color: EqColors.lavender,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Up to ${widget.table.seats} seats · Experience Quality',
                        style: GoogleFonts.poppins(
                          fontSize: 12,
                          color: EqColors.textMuted,
                        ),
                      ),
                      const SizedBox(height: 24),
                      TextFormField(
                        controller: _nameController,
                        textCapitalization: TextCapitalization.words,
                        style: GoogleFonts.poppins(color: EqColors.textPrimary),
                        decoration: const InputDecoration(
                          labelText: 'Full name',
                          hintText: 'Guest name',
                        ),
                        validator: (v) =>
                            (v == null || v.trim().isEmpty) ? 'Required' : null,
                      ),
                      const SizedBox(height: 14),
                      TextFormField(
                        controller: _phoneController,
                        keyboardType: TextInputType.phone,
                        style: GoogleFonts.poppins(color: EqColors.textPrimary),
                        decoration: const InputDecoration(
                          labelText: 'Phone',
                          hintText: '+91 …',
                        ),
                        validator: (v) =>
                            (v == null || v.trim().length < 8) ? 'Required' : null,
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(
                            child: _PickerField(
                              label: 'Date',
                              value:
                                  '${_date.day}/${_date.month}/${_date.year}',
                              onTap: _pickDate,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: _PickerField(
                              label: 'Time',
                              value: _time.format(context),
                              onTap: _pickTime,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      Text(
                        'Guests',
                        style: GoogleFonts.poppins(
                          fontSize: 12,
                          color: EqColors.lavender,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          _GuestChip(
                            icon: Icons.remove,
                            onTap: () {
                              if (_guests > 1) {
                                setState(() => _guests--);
                              }
                            },
                          ),
                          Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 16),
                            child: Text(
                              '$_guests',
                              style: GoogleFonts.playfairDisplay(
                                fontSize: 24,
                                color: EqColors.gold,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          _GuestChip(
                            icon: Icons.add,
                            onTap: () {
                              if (_guests < widget.table.seats) {
                                setState(() => _guests++);
                              }
                            },
                          ),
                          const Spacer(),
                          Text(
                            'max ${widget.table.seats}',
                            style: GoogleFonts.poppins(
                              fontSize: 11,
                              color: EqColors.textDeactive,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),
                      TextFormField(
                        controller: _notesController,
                        maxLines: 3,
                        style: GoogleFonts.poppins(color: EqColors.textPrimary),
                        decoration: const InputDecoration(
                          labelText: 'Notes (optional)',
                          hintText: 'Allergies, occasion…',
                          alignLabelWithHint: true,
                        ),
                      ),
                      const SizedBox(height: 28),
                      SizedBox(
                        height: 48,
                        child: FilledButton(
                          onPressed: _submitting ? null : _submit,
                          style: FilledButton.styleFrom(
                            backgroundColor: EqColors.primaryAccent,
                            foregroundColor: EqColors.textPrimary,
                            shape: const StadiumBorder(),
                          ),
                          child: _submitting
                              ? const SizedBox(
                                  width: 22,
                                  height: 22,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: EqColors.textPrimary,
                                  ),
                                )
                              : Text(
                                  'RESERVE  TABLE',
                                  style: GoogleFonts.poppins(
                                    fontWeight: FontWeight.w600,
                                    fontSize: 14,
                                    letterSpacing: -0.7,
                                  ),
                                ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _PickerField extends StatelessWidget {
  const _PickerField({
    required this.label,
    required this.value,
    required this.onTap,
  });

  final String label;
  final String value;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: InputDecorator(
        decoration: InputDecoration(labelText: label),
        child: Text(
          value,
          style: GoogleFonts.poppins(color: EqColors.textPrimary, fontSize: 14),
        ),
      ),
    );
  }
}

class _GuestChip extends StatelessWidget {
  const _GuestChip({required this.icon, required this.onTap});

  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: EqColors.glassFill,
      shape: const CircleBorder(
        side: BorderSide(color: EqColors.glassBorder),
      ),
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: onTap,
        child: SizedBox(
          width: 40,
          height: 40,
          child: Icon(icon, size: 18, color: EqColors.gold),
        ),
      ),
    );
  }
}
