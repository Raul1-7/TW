from django import forms
from .models import Review

class ReviewForm(forms.ModelForm):
    class Meta:
        model = Review
        fields = ['email', 'rating', 'comment']
        labels = {
            'email': 'Adresă Email',
            'rating': 'Notă (1 - 5)',
            'comment': 'Comentariu',
        }
        widgets = {
            'email': forms.EmailInput(attrs={'placeholder': 'ex: prenume.nume@e-uvt.ro'}),
            'comment': forms.Textarea(attrs={'rows': 4, 'placeholder': 'Scrie părerea ta despre platformă...'}),
        }